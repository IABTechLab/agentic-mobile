/**
 * A2A Protocol Handlers
 *
 * JSON-RPC handlers for A2A protocol methods
 */

import { inventoryHandlers } from "../protocols/inventory.js";
import { pricingHandlers } from "../protocols/pricing.js";
import { reportingHandlers } from "../protocols/reporting.js";
import { enrichAgentCard, generateAgentCard } from "./agent-card.js";
import { taskManager } from "./task-manager.js";
import type {
  CancelTaskParams,
  DataPart,
  GetTaskParams,
  JsonRpcRequest,
  JsonRpcResponse,
  SendMessageParams,
  Task,
} from "./types.js";
import { ErrorCodes } from "./types.js";

// All skill handlers
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const skillHandlers: Record<string, (params: any) => Promise<unknown>> = {
  ...inventoryHandlers,
  ...pricingHandlers,
  ...reportingHandlers,
};

/**
 * Extract skill invocation from message parts
 */
function extractSkillInvocation(
  parts: SendMessageParams["message"]["parts"]
): { skill: string; input: unknown } | null {
  for (const part of parts) {
    if (part.type === "data") {
      const data = (part as DataPart).data as Record<string, unknown>;
      if (data.skill && typeof data.skill === "string") {
        return {
          skill: data.skill,
          input: data.input || {},
        };
      }
    }
  }
  return null;
}

/**
 * Handle message/send - Create or continue a task
 */
async function handleSendMessage(params: SendMessageParams): Promise<{ task: Task }> {
  // Create or get task
  let task: Task;
  if (params.taskId) {
    const existing = taskManager.getTask(params.taskId);
    if (!existing) {
      throw { code: ErrorCodes.TASK_NOT_FOUND, message: "Task not found" };
    }
    task = existing;
  } else {
    task = taskManager.createTask(params.contextId);
  }

  // Add user message to history
  taskManager.addMessage(task.id, "user", params.message.parts);

  // Update to working state
  taskManager.updateState(task.id, "WORKING");

  // Check for skill invocation
  const invocation = extractSkillInvocation(params.message.parts);

  if (invocation) {
    const handler = skillHandlers[invocation.skill];
    if (!handler) {
      taskManager.failTask(task.id, `Unknown skill: ${invocation.skill}`);
      throw {
        code: ErrorCodes.SKILL_NOT_FOUND,
        message: `Unknown skill: ${invocation.skill}`,
      };
    }

    try {
      const result = await handler(invocation.input);

      // Add agent response to history
      taskManager.addMessage(task.id, "agent", [
        {
          type: "data",
          mimeType: "application/json",
          data: result,
        },
      ]);

      // Complete task with result
      taskManager.completeTask(task.id, result);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      taskManager.failTask(task.id, message);
      throw { code: ErrorCodes.INTERNAL_ERROR, message };
    }
  } else {
    // No skill invocation - could be natural language
    // For now, require explicit skill invocation
    taskManager.updateState(
      task.id,
      "INPUT_REQUIRED",
      "Please specify a skill to invoke using { skill: 'skill_id', input: {...} }"
    );
  }

  return { task: taskManager.getTask(task.id)! };
}

/**
 * Handle task/get - Get task status
 */
async function handleGetTask(params: GetTaskParams): Promise<Task> {
  const task = taskManager.getTask(params.taskId);
  if (!task) {
    throw { code: ErrorCodes.TASK_NOT_FOUND, message: "Task not found" };
  }
  return task;
}

/**
 * Handle task/cancel - Cancel a task
 */
async function handleCancelTask(params: CancelTaskParams): Promise<Task> {
  const task = taskManager.cancelTask(params.taskId);
  if (!task) {
    throw { code: ErrorCodes.TASK_NOT_FOUND, message: "Task not found" };
  }
  return task;
}

/**
 * Handle agent/card - Get agent capabilities
 */
async function handleGetAgentCard(baseUrl: string): Promise<ReturnType<typeof enrichAgentCard>> {
  const card = generateAgentCard(baseUrl);
  return enrichAgentCard(card);
}

/**
 * Main A2A request handler
 */
export async function handleA2ARequest(
  request: JsonRpcRequest,
  baseUrl: string
): Promise<JsonRpcResponse> {
  const { id, method, params } = request;

  try {
    let result: unknown;

    switch (method) {
      case "message/send":
        result = await handleSendMessage(params as SendMessageParams);
        break;

      case "task/get":
        result = await handleGetTask(params as GetTaskParams);
        break;

      case "task/cancel":
        result = await handleCancelTask(params as CancelTaskParams);
        break;

      case "agent/card":
        result = await handleGetAgentCard(baseUrl);
        break;

      default:
        return {
          jsonrpc: "2.0",
          id,
          error: {
            code: ErrorCodes.METHOD_NOT_FOUND,
            message: `Unknown method: ${method}`,
          },
        };
    }

    return {
      jsonrpc: "2.0",
      id,
      result,
    };
  } catch (error) {
    const err = error as { code?: number; message?: string };
    return {
      jsonrpc: "2.0",
      id,
      error: {
        code: err.code || ErrorCodes.INTERNAL_ERROR,
        message: err.message || "Internal error",
      },
    };
  }
}

/**
 * Handle task subscription (returns async iterator for SSE)
 */
export function subscribeToTask(taskId: string): {
  unsubscribe: () => void;
  events: AsyncGenerator<Task>;
} {
  const task = taskManager.getTask(taskId);
  if (!task) {
    throw { code: ErrorCodes.TASK_NOT_FOUND, message: "Task not found" };
  }

  // Capture task for use in generator (TypeScript narrowing doesn't persist into nested functions)
  const initialTask: Task = task;

  let resolve: ((task: Task) => void) | null = null;
  const pending: Task[] = [];

  const unsubscribe = taskManager.subscribe(taskId, (updatedTask) => {
    if (resolve) {
      resolve(updatedTask);
      resolve = null;
    } else {
      pending.push(updatedTask);
    }
  });

  async function* eventGenerator(): AsyncGenerator<Task> {
    // Yield current state first
    yield initialTask;

    // Then yield updates
    while (true) {
      if (pending.length > 0) {
        yield pending.shift()!;
      } else {
        const update = await new Promise<Task>((r) => {
          resolve = r;
        });
        yield update;

        // Stop if terminal state
        const terminalStates = ["COMPLETED", "FAILED", "CANCELLED", "REJECTED"];
        if (terminalStates.includes(update.status.state)) {
          break;
        }
      }
    }
  }

  return {
    unsubscribe,
    events: eventGenerator(),
  };
}
