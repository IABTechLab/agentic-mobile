/**
 * A2A Task Manager
 *
 * Manages task lifecycle, state transitions, and artifact storage
 */

import type { Artifact, Message, Task, TaskState } from "./types.js";

// Generate unique IDs
let taskCounter = 0;
let messageCounter = 0;
let contextCounter = 0;

function generateTaskId(): string {
  return `task_${Date.now().toString(36)}${(taskCounter++).toString(36)}`;
}

function generateMessageId(): string {
  return `msg_${Date.now().toString(36)}${(messageCounter++).toString(36)}`;
}

function generateContextId(): string {
  return `ctx_${Date.now().toString(36)}${(contextCounter++).toString(36)}`;
}

// In-memory task storage
const tasks = new Map<string, Task>();
const contextTasks = new Map<string, string[]>(); // contextId -> taskIds

// Event emitter for subscriptions
type TaskListener = (task: Task) => void;
const taskListeners = new Map<string, Set<TaskListener>>();

export const taskManager = {
  /**
   * Create a new task
   */
  createTask(contextId?: string): Task {
    const id = generateTaskId();
    const ctx = contextId || generateContextId();

    const task: Task = {
      id,
      contextId: ctx,
      status: {
        state: "SUBMITTED",
        timestamp: new Date().toISOString(),
      },
      artifacts: [],
      history: [],
    };

    tasks.set(id, task);

    // Track by context
    const contextTaskList = contextTasks.get(ctx) || [];
    contextTaskList.push(id);
    contextTasks.set(ctx, contextTaskList);

    return task;
  },

  /**
   * Get task by ID
   */
  getTask(taskId: string): Task | undefined {
    return tasks.get(taskId);
  },

  /**
   * Get tasks by context ID
   */
  getTasksByContext(contextId: string): Task[] {
    const taskIds = contextTasks.get(contextId) || [];
    return taskIds.map((id) => tasks.get(id)).filter((t): t is Task => !!t);
  },

  /**
   * Update task state
   */
  updateState(taskId: string, state: TaskState, message?: string): Task | undefined {
    const task = tasks.get(taskId);
    if (!task) return undefined;

    task.status = {
      state,
      timestamp: new Date().toISOString(),
      message,
    };

    // Notify listeners
    this.notifyListeners(taskId, task);

    return task;
  },

  /**
   * Add message to task history
   */
  addMessage(taskId: string, role: "user" | "agent", parts: Message["parts"]): Task | undefined {
    const task = tasks.get(taskId);
    if (!task) return undefined;

    const message: Message = {
      messageId: generateMessageId(),
      role,
      parts,
      timestamp: new Date().toISOString(),
    };

    task.history = task.history || [];
    task.history.push(message);

    return task;
  },

  /**
   * Add artifact to task
   */
  addArtifact(taskId: string, artifact: Artifact): Task | undefined {
    const task = tasks.get(taskId);
    if (!task) return undefined;

    task.artifacts = task.artifacts || [];
    task.artifacts.push(artifact);

    return task;
  },

  /**
   * Complete task with result
   */
  completeTask(taskId: string, result: unknown): Task | undefined {
    const task = tasks.get(taskId);
    if (!task) return undefined;

    // Add result as artifact
    this.addArtifact(taskId, {
      type: "data",
      mimeType: "application/json",
      data: result,
    });

    // Update state
    return this.updateState(taskId, "COMPLETED");
  },

  /**
   * Fail task with error
   */
  failTask(taskId: string, error: string): Task | undefined {
    return this.updateState(taskId, "FAILED", error);
  },

  /**
   * Cancel task
   */
  cancelTask(taskId: string): Task | undefined {
    const task = tasks.get(taskId);
    if (!task) return undefined;

    // Can only cancel non-terminal tasks
    const terminalStates: TaskState[] = ["COMPLETED", "FAILED", "CANCELLED", "REJECTED"];
    if (terminalStates.includes(task.status.state)) {
      return task;
    }

    return this.updateState(taskId, "CANCELLED");
  },

  /**
   * Subscribe to task updates
   */
  subscribe(taskId: string, listener: TaskListener): () => void {
    if (!taskListeners.has(taskId)) {
      taskListeners.set(taskId, new Set());
    }
    taskListeners.get(taskId)?.add(listener);

    // Return unsubscribe function
    return () => {
      taskListeners.get(taskId)?.delete(listener);
    };
  },

  /**
   * Notify listeners of task update
   */
  notifyListeners(taskId: string, task: Task): void {
    const listeners = taskListeners.get(taskId);
    if (listeners) {
      for (const listener of listeners) {
        try {
          listener(task);
        } catch {
          // Ignore listener errors
        }
      }
    }
  },

  /**
   * List all tasks (for debugging)
   */
  listTasks(): Task[] {
    return Array.from(tasks.values());
  },
};
