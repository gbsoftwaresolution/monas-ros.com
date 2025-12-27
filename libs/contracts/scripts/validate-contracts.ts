import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promises as fs } from 'node:fs';

import SwaggerParser from '@apidevtools/swagger-parser';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type Problem = { file: string; message: string };

async function listFilesRecursive(dir: string): Promise<string[]> {
  const out: string[] = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const ent of entries) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...(await listFilesRecursive(p)));
    else out.push(p);
  }
  return out;
}

function isServiceOpenApiFile(filePath: string): boolean {
  const normalized = filePath.split(path.sep).join('/');
  return /\/services\/[\w-]+\/openapi\/v\d+\.ya?ml$/i.test(normalized);
}

function isVersionedOpenApiFile(filePath: string): boolean {
  return /v\d+\.ya?ml$/i.test(path.basename(filePath));
}

async function validateOpenApi(filePath: string): Promise<void> {
  // swagger-parser resolves external $refs; it supports OpenAPI 3.1 documents.
  await SwaggerParser.validate(filePath);
}

async function main(): Promise<void> {
  const repoRoot = path.resolve(__dirname, '../../..');
  const servicesDir = path.join(repoRoot, 'services');
  const commonDir = path.join(repoRoot, 'libs', 'contracts', 'common');

  const problems: Problem[] = [];

  // Ensure shared schemas exist.
  for (const required of ['error.yaml', 'pagination.yaml', 'headers.yaml']) {
    const p = path.join(commonDir, required);
    try {
      await fs.access(p);
    } catch {
      problems.push({ file: p, message: 'Missing required shared schema file' });
    }
  }

  const allServiceFiles = await listFilesRecursive(servicesDir);
  const openApiFiles = allServiceFiles.filter(isServiceOpenApiFile);

  if (!openApiFiles.length) {
    problems.push({
      file: servicesDir,
      message: 'No versioned service OpenAPI files found under services/*/openapi/v*.yaml',
    });
  }

  for (const filePath of openApiFiles) {
    if (!isVersionedOpenApiFile(filePath)) {
      problems.push({ file: filePath, message: 'OpenAPI file must be versioned (vN.yaml)' });
      continue;
    }

    try {
      await validateOpenApi(filePath);
    } catch (err) {
      problems.push({
        file: filePath,
        message: err instanceof Error ? err.message : String(err),
      });
    }
  }

  if (problems.length) {
    for (const p of problems) {
      // eslint-disable-next-line no-console
      console.error(`[contracts] ${p.file}: ${p.message}`);
    }
    process.exit(1);
  }

  // eslint-disable-next-line no-console
  console.log(`[contracts] OK (${openApiFiles.length} OpenAPI specs validated)`);
}

void main();
