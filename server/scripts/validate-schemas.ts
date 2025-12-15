#!/usr/bin/env tsx
/**
 * Validate schemas and mapped examples against the registry.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Ajv from "ajv";
import addFormats from "ajv-formats";
import { glob } from "glob";

type SchemaIndex = {
  versions: Record<string, Record<string, string[]>>;
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, "..", "..");
const schemaIndexPath = path.join(repoRoot, "schemas", "index.json");

function loadJson(filePath: string) {
  return JSON.parse(readFileSync(filePath, "utf-8"));
}

function loadSchemaPaths(index: SchemaIndex): string[] {
  const paths: string[] = [];
  for (const version of Object.values(index.versions)) {
    for (const area of Object.values(version)) {
      paths.push(...area);
    }
  }
  return paths;
}

async function main() {
  const ajv = new Ajv({ strict: false, allErrors: true, validateSchema: false });
  addFormats(ajv);

  const schemaIndex = loadJson(schemaIndexPath) as SchemaIndex;
  const schemaPaths = loadSchemaPaths(schemaIndex);

  // Map relative paths to $ids for lookup
  const pathToId: Record<string, string> = {};

  // Load and register schemas
  for (const relPath of schemaPaths) {
    const absolutePath = path.join(repoRoot, relPath);
    const schema = loadJson(absolutePath);
    const schemaId = schema.$id || relPath;
    ajv.addSchema(schema, schemaId);
    pathToId[relPath] = schemaId;
  }

  // Infer example → schema mapping based on naming convention
  const exampleSchemaMap: Record<string, string> = {};
  const examplePaths = await glob("examples/*.json", { cwd: repoRoot });

  const candidateSchemas = schemaPaths.reduce<Record<string, string>>((acc, relPath) => {
    const base = path.basename(relPath, ".json");
    acc[base] = relPath;
    return acc;
  }, {});

  for (const relExamplePath of examplePaths) {
    const base = path.basename(relExamplePath, ".json");
    // try exact match
    if (candidateSchemas[base]) {
      exampleSchemaMap[path.basename(relExamplePath)] = candidateSchemas[base];
      continue;
    }
    // try kebab to path (creative-asset -> creative/asset)
    const parts = base.split("-");
    if (parts.length > 1) {
      const reconstructed = `schemas/v1/${parts.slice(0, -1).join("/")}/${parts.at(-1)}.json`;
      if (schemaPaths.includes(reconstructed)) {
        exampleSchemaMap[path.basename(relExamplePath)] = reconstructed;
      }
    }
  }

  const errors: string[] = [];

  for (const relExamplePath of examplePaths) {
    const filePath = path.join(repoRoot, relExamplePath);
    const payload = loadJson(filePath);
    const mappedSchema = exampleSchemaMap[path.basename(relExamplePath)];

    if (!mappedSchema) {
      // Skip examples without an explicit schema mapping
      continue;
    }

    // Look up by $id (which was used to register the schema)
    const schemaId = pathToId[mappedSchema];
    const validate = ajv.getSchema(schemaId);
    if (!validate) {
      errors.push(`Schema not found for example ${relExamplePath}: ${mappedSchema} (id: ${schemaId})`);
      continue;
    }

    // Examples may be RPC request/response pairs - validate the response.result if present
    const dataToValidate = payload.response?.result ?? payload;

    const valid = validate(dataToValidate);
    if (!valid) {
      const detail = ajv.errorsText(validate.errors, { dataVar: relExamplePath });
      errors.push(`${relExamplePath} failed: ${detail}`);
    }
  }

  if (errors.length) {
    console.error("Schema validation failed:");
    for (const err of errors) {
      console.error(`- ${err}`);
    }
    process.exit(1);
  }

  console.log(`Validated ${schemaPaths.length} schemas`);
  console.log(`Validated ${Object.keys(exampleSchemaMap).length} mapped examples`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
