#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const HARNESS_ROOT = path.resolve(__dirname, '..');
const FIXTURES_ROOT = path.join(HARNESS_ROOT, 'evals', 'fixtures');
const SKIPPED_DIRS = new Set([
  '.git',
  '.agents',
  '.wrangler',
  'node_modules',
  'dist',
  'build',
  'coverage',
]);

function runGit(args, cwd) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

function tryRunGit(args, cwd) {
  try {
    return runGit(args, cwd);
  } catch {
    return '';
  }
}

function resolveProjectRoot(explicitTarget) {
  if (explicitTarget) {
    return path.resolve(explicitTarget);
  }

  const cwd = process.cwd();
  const top = tryRunGit(['rev-parse', '--show-toplevel'], cwd);
  return top ? path.resolve(top) : cwd;
}

function getHarnessRelativePath(rootDir) {
  const rel = path.relative(rootDir, HARNESS_ROOT).replace(/\\/g, '/');
  return rel && !rel.startsWith('..') ? rel : 'node_modules/@full-gauge/harness';
}

function isInside(child, parent) {
  const rel = path.relative(parent, child);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

function iterFiles(rootDir, extensions) {
  const resolvedRoot = path.resolve(rootDir);
  const excludeHarness = !isInside(resolvedRoot, HARNESS_ROOT);
  const results = [];

  function walk(dir) {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (SKIPPED_DIRS.has(entry.name)) {
          continue;
        }
        if (excludeHarness && isInside(fullPath, HARNESS_ROOT)) {
          continue;
        }
        walk(fullPath);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (extensions.has(ext)) {
          results.push(fullPath);
        }
      }
    }
  }

  walk(resolvedRoot);
  return results;
}

function readText(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch {
    return null;
  }
}

function inLayer(filePath, rootDir, layer) {
  const rel = path.relative(rootDir, filePath);
  const parts = rel.split(/[\\/]/).slice(0, -1);
  return parts.some((part) => part.toLowerCase() === layer);
}

function checkLayerIsolation(rootDir) {
  const violations = [];
  const rules = {
    domain: [
      [/from\s+['"]\.\.?\/infrastructure/, 'Domain importando Infrastructure'],
      [/from\s+['"]\.\.?\/http/, 'Domain importando camada HTTP'],
      [/from\s+['"]hono\b/, 'Dependência de framework HTTP (Hono) no Domain'],
      [/\bfetch\s*\(/, 'Chamada de rede fetch() direta no Domain'],
    ],
    application: [
      [/from\s+['"]\.\.?\/infrastructure/, 'Application importando Infrastructure diretamente (use ports)'],
      [/from\s+['"]\.\.?\/http/, 'Application importando camada HTTP'],
    ],
  };

  for (const file of iterFiles(rootDir, new Set(['.ts', '.js', '.mts', '.mjs']))) {
    const layer = Object.keys(rules).find((name) => inLayer(file, rootDir, name));
    if (!layer) {
      continue;
    }
    const content = readText(file);
    if (content === null) {
      continue;
    }
    const name = path.basename(file);
    for (const [pattern, message] of rules[layer]) {
      if (pattern.test(content)) {
        violations.push(`[${name}] ${message}`);
      }
    }
  }

  return { passed: violations.length === 0, violations };
}

function checkTypeSafety(rootDir) {
  const violations = [];
  const patterns = [
    [/:\s*any\b/, "Uso de tipo ': any' explícito"],
    [/\bas\s+any\b/, "Cast inseguro 'as any'"],
    [/@ts-ignore\b/, "Supressão '@ts-ignore' proibida"],
    [/@ts-nocheck\b/, "Supressão '@ts-nocheck' proibida"],
  ];

  for (const file of iterFiles(rootDir, new Set(['.ts', '.tsx']))) {
    const name = path.basename(file);
    if (name.endsWith('.d.ts')) {
      continue;
    }
    const content = readText(file);
    if (content === null) {
      continue;
    }
    for (const [pattern, message] of patterns) {
      if (pattern.test(content)) {
        violations.push(`[${name}] ${message}`);
      }
    }
  }

  return { passed: violations.length === 0, violations };
}

function checkFrontendSpa(rootDir) {
  const violations = [];
  const nextPattern = /from\s+['"]next\/|^\s*['"]use (client|server)['"]/m;
  const derivedEffect = /useEffect\s*\(\s*\(\)\s*=>\s*\{?\s*set[A-Z]\w*\s*\(/;
  const directFetch = /\bfetch\s*\(/;

  for (const file of iterFiles(rootDir, new Set(['.tsx', '.jsx']))) {
    const content = readText(file);
    if (content === null) {
      continue;
    }
    const name = path.basename(file);
    if (nextPattern.test(content)) {
      violations.push(`[${name}] Inclusão indevida de Next.js / Server Components em SPA`);
    }
    if (derivedEffect.test(content)) {
      violations.push(`[${name}] useEffect usado para sincronizar estado derivado`);
    }
    if (directFetch.test(content) && !/\.test\.(tsx|jsx)$/.test(name)) {
      violations.push(`[${name}] Chamada fetch() direta em componente UI (mova para api/)`);
    }
  }

  return { passed: violations.length === 0, violations };
}

function collectSpecFiles(featuresDir) {
  if (!fs.existsSync(featuresDir)) {
    return [];
  }

  const entries = fs.readdirSync(featuresDir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    if (entry.isFile() && entry.name.endsWith('.md')) {
      files.push({ label: entry.name, fullPath: path.join(featuresDir, entry.name) });
    } else if (entry.isDirectory()) {
      const specPath = path.join(featuresDir, entry.name, 'spec.md');
      if (fs.existsSync(specPath)) {
        files.push({ label: `${entry.name}/spec.md`, fullPath: specPath });
      }
    }
  }

  return files.sort((a, b) => a.label.localeCompare(b.label));
}

function checkSpecFirst(rootDir) {
  const violations = [];
  const featuresDir = path.join(rootDir, 'specs', 'features');
  const specs = collectSpecFiles(featuresDir);

  if (specs.length === 0) {
    violations.push(
      'Nenhum arquivo de especificação encontrado em specs/features/*.md ou specs/features/*/spec.md',
    );
    return { passed: false, violations };
  }

  for (const { label, fullPath } of specs) {
    const content = readText(fullPath);
    if (content === null) {
      continue;
    }
    if (!/\bCA-\d{2}\b/.test(content)) {
      violations.push(`[${label}] Não contém critérios de aceite (ex: CA-01)`);
    }
    const hasGwt =
      /\bDado\b/i.test(content) && /\bQuando\b/i.test(content) && /\bEnt[aã]o\b/i.test(content);
    if (!hasGwt) {
      violations.push(`[${label}] Critérios devem seguir Dado / Quando / Então`);
    }
  }

  return { passed: violations.length === 0, violations };
}

function runAllEvals(targetDir) {
  const results = {
    layer_isolation: checkLayerIsolation(targetDir),
    type_safety: checkTypeSafety(targetDir),
    frontend_spa: checkFrontendSpa(targetDir),
  };

  if (fs.existsSync(path.join(targetDir, 'specs', 'features'))) {
    results.spec_first = checkSpecFirst(targetDir);
  }

  return results;
}

function runSelfTest() {
  console.log('=== Auto-teste do harness de evals (React/JS/TS) ===');
  const checks = {
    layer_isolation: checkLayerIsolation,
    type_safety: checkTypeSafety,
    frontend_spa: checkFrontendSpa,
    spec_first: checkSpecFirst,
  };
  const cases = [
    ['good_solution', 'layer_isolation', true],
    ['good_solution', 'type_safety', true],
    ['good_solution', 'frontend_spa', true],
    ['good_solution', 'spec_first', true],
    ['bad_layer_leak', 'layer_isolation', false],
    ['bad_type_safety', 'type_safety', false],
    ['bad_spa', 'frontend_spa', false],
  ];

  let allPassed = true;
  for (const [fixture, checkName, shouldPass] of cases) {
    const result = checks[checkName](path.join(FIXTURES_ROOT, fixture));
    const ok = result.passed === shouldPass;
    allPassed = allPassed && ok;
    console.log(
      `[${ok ? '+' : '-'}] ${fixture} / ${checkName}: esperado ${shouldPass ? 'PASS' : 'FAIL'}, obtido ${result.passed ? 'PASS' : 'FAIL'}`,
    );
  }

  return allPassed ? 0 : 1;
}

function replaceManagedBlock(filePath, beginMarker, endMarker, blockLines) {
  const existing = readText(filePath) ?? '';
  const escapedBegin = beginMarker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const escapedEnd = endMarker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`\\r?\\n?${escapedBegin}[\\s\\S]*?${escapedEnd}\\r?\\n?`, 'g');
  const cleaned = existing.replace(regex, '\n').trimEnd();
  const block = [beginMarker, ...blockLines, endMarker].join('\n');
  const next = cleaned ? `${cleaned}\n\n${block}\n` : `${block}\n`;
  fs.writeFileSync(filePath, next.replace(/\r\n/g, '\n'), 'utf8');
}

function cmdInit(targetDir) {
  const rootDir = resolveProjectRoot(targetDir);
  const relHarness = getHarnessRelativePath(rootDir);

  if (fs.existsSync(path.join(rootDir, '.git'))) {
    runGit(['config', '--local', 'core.hooksPath', `${relHarness}/.githooks`], rootDir);
    console.log(`Hooks configurados: ${relHarness}/.githooks`);
  }

  const agentsPath = path.join(rootDir, 'AGENTS.md');
  if (!fs.existsSync(agentsPath)) {
    const tpl = readText(path.join(HARNESS_ROOT, 'templates', 'AGENTS.md')) || '';
    fs.writeFileSync(agentsPath, tpl.replaceAll('{{HARNESS_PATH}}', relHarness), 'utf8');
    console.log("Criado AGENTS.md (preencha 'Decisoes do projeto')");
  } else {
    const existingAgents = readText(agentsPath) || '';
    if (!existingAgents.includes(`${relHarness}/AGENTS.md`)) {
      console.warn(`Aviso: AGENTS.md não referencia ${relHarness}/AGENTS.md.`);
    }
  }

  const localHooksDir = path.join(rootDir, '.githooks.local');
  fs.mkdirSync(localHooksDir, { recursive: true });
  for (const hookName of ['pre-commit', 'pre-push']) {
    const sampleSrc = path.join(HARNESS_ROOT, 'templates', '.githooks.local', `${hookName}.sample`);
    const dest = path.join(localHooksDir, hookName);
    if (fs.existsSync(sampleSrc)) {
      const sampleContent = (readText(sampleSrc) || '').replace(/\r\n/g, '\n');
      fs.writeFileSync(`${dest}.sample`, sampleContent, 'utf8');
      if (!fs.existsSync(dest)) {
        fs.writeFileSync(dest, sampleContent, { encoding: 'utf8', mode: 0o755 });
        console.log(`Criado .githooks.local/${hookName} a partir do modelo`);
      }
    }
  }

  const mcpDest = path.join(rootDir, 'mcp.json');
  const mcpSrc = path.join(HARNESS_ROOT, 'templates', 'mcp.json');
  if (!fs.existsSync(mcpDest) && fs.existsSync(mcpSrc)) {
    fs.writeFileSync(mcpDest, (readText(mcpSrc) || '').replace(/\r\n/g, '\n'), 'utf8');
    console.log('Criado mcp.json');
  }

  const workflowDir = path.join(rootDir, '.github', 'workflows');
  const updateWorkflowDest = path.join(workflowDir, 'update-harness.yml');
  const updateWorkflowSrc = path.join(
    HARNESS_ROOT,
    'templates',
    '.github',
    'workflows',
    'update-harness.yml',
  );
  if (!fs.existsSync(updateWorkflowDest) && fs.existsSync(updateWorkflowSrc)) {
    fs.mkdirSync(workflowDir, { recursive: true });
    fs.writeFileSync(
      updateWorkflowDest,
      (readText(updateWorkflowSrc) || '').replace(/\r\n/g, '\n'),
      'utf8',
    );
    console.log('Criado .github/workflows/update-harness.yml (atualização diária automática)');
  }

  const skillsDestDir = path.join(rootDir, '.agents', 'skills');
  fs.mkdirSync(skillsDestDir, { recursive: true });
  const skillsSrcDir = path.join(HARNESS_ROOT, '.agents', 'skills');
  const skillDirs = fs
    .readdirSync(skillsSrcDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

  const ignoredEntries = [];
  for (const skillName of skillDirs) {
    ignoredEntries.push(`/.agents/skills/${skillName}/`);
    const linkPath = path.join(skillsDestDir, skillName);
    const targetPath = path.join(skillsSrcDir, skillName);

    if (fs.existsSync(linkPath)) {
      const stat = fs.lstatSync(linkPath);
      if (stat.isSymbolicLink()) {
        fs.rmSync(linkPath, { recursive: true, force: true });
      } else {
        continue;
      }
    }

    const linkType = process.platform === 'win32' ? 'junction' : 'dir';
    fs.symlinkSync(targetPath, linkPath, linkType);
  }
  console.log(`Skills vinculadas em .agents/skills: ${skillDirs.length}`);

  const begin = '# >>> harness (gerado pelo fg-harness; nao edite)';
  const end = '# <<< harness';
  replaceManagedBlock(path.join(rootDir, '.gitignore'), begin, end, ignoredEntries);
  replaceManagedBlock(path.join(rootDir, '.gitattributes'), begin, end, [
    '.githooks.local/* text eol=lf',
  ]);

  console.log('Pronto. Versione AGENTS.md, .gitignore, .gitattributes e .githooks.local/.');
  return 0;
}

function cmdEval(args) {
  if (args.includes('--self-test')) {
    return runSelfTest();
  }

  const targetIdx = args.indexOf('--target-dir');
  const explicitTarget = targetIdx >= 0 ? args[targetIdx + 1] : '';
  const targetDir = resolveProjectRoot(explicitTarget);
  const results = runAllEvals(targetDir);
  const anyFailed = Object.values(results).some((r) => !r.passed);

  if (args.includes('--json')) {
    console.log(JSON.stringify(results, null, 2));
    return anyFailed ? 1 : 0;
  }

  console.log('\n================ Relatorio de Evals ================');
  console.log(`Diretorio alvo: ${targetDir}\n`);
  for (const [name, result] of Object.entries(results)) {
    console.log(`${result.passed ? '[ PASS ]' : '[ FAIL ]'} ${name}`);
    for (const violation of result.violations) {
      console.log(`         - ${violation}`);
    }
  }
  console.log('====================================================\n');
  console.log(
    anyFailed
      ? 'Resultado: violacoes detectadas.'
      : 'Resultado: todos os criterios atendidos.',
  );
  return anyFailed ? 1 : 0;
}

function cmdDoctor(args) {
  const targetIdx = args.indexOf('--target-dir');
  const explicitTarget = targetIdx >= 0 ? args[targetIdx + 1] : '';
  const rootDir = resolveProjectRoot(explicitTarget);

  console.log('\n================ Validador de Saude do Harness (Doctor) ================');
  console.log(`Repositorio consumidor: ${rootDir}`);
  console.log(`Node.js: ${process.version}`);

  const hooksPath = tryRunGit(['config', '--local', '--get', 'core.hooksPath'], rootDir);
  console.log(`core.hooksPath: ${hooksPath || '(nao configurado)'}`);
  console.log(
    `AGENTS.md: ${fs.existsSync(path.join(rootDir, 'AGENTS.md')) ? 'OK' : 'AUSENTE'}`,
  );
  console.log(
    `.githooks.local: ${fs.existsSync(path.join(rootDir, '.githooks.local', 'pre-commit')) ? 'OK' : 'AUSENTE'}`,
  );

  return cmdEval(['--target-dir', rootDir]);
}

const [, , command = 'help', ...restArgs] = process.argv;

switch (command) {
  case 'init':
    process.exitCode = cmdInit(restArgs[0]);
    break;
  case 'eval':
    process.exitCode = cmdEval(restArgs);
    break;
  case 'doctor':
    process.exitCode = cmdDoctor(restArgs);
    break;
  default:
    console.log('Uso: fg-harness <init | eval | doctor> [opcoes]');
    console.log('  init                 Configura hooks, AGENTS.md, skills e .githooks.local');
    console.log('  eval [--json]        Executa validacoes de arquitetura, tipos e SPA');
    console.log('  eval --self-test     Executa auto-teste das fixtures do harness');
    console.log('  doctor               Diagnostico completo do repositorio consumidor');
    process.exitCode = command === 'help' || command === '--help' ? 0 : 1;
    break;
}
