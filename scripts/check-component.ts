// Usage: npm run check:component -- <name>
// Verifies a new QBDS component ships every required file. Single source for
// "is it complete?" so workflows and skills do not restate the list.
import * as fs from 'node:fs';
import * as path from 'node:path';

const name = process.argv[2];

if (!name || !/^[a-z][a-z0-9-]*$/.test(name)) {
  console.error('Usage: npm run check:component -- <kebab-case-name>');
  process.exit(2);
}

const root = process.cwd();
const rel = (p: string) => path.relative(root, p);
const exists = (...parts: string[]) => fs.existsSync(path.join(root, ...parts));
const problems: string[] = [];

const uiFile = `src/components/ui/${name}.tsx`;
const demoFile = `src/app/demo/[name]/ui/${name}.tsx`;
const testFile = `src/tests/${name}.test.tsx`;

if (!exists(uiFile)) problems.push(`missing ${uiFile}`);
if (!exists(demoFile)) problems.push(`missing ${demoFile}`);
if (!exists(testFile)) problems.push(`missing ${testFile}`);

const demoIndex = path.join(root, 'src/app/demo/[name]/index.tsx');
if (
  fs.existsSync(demoIndex) &&
  !fs.readFileSync(demoIndex, 'utf8').includes(`/ui/${name}'`)
) {
  problems.push(`src/app/demo/[name]/index.tsx does not import ./ui/${name}`);
}

const registry = JSON.parse(
  fs.readFileSync(path.join(root, 'registry.json'), 'utf8'),
) as {
  items: { name: string; type: string; files?: { path: string }[] }[];
};
const item = registry.items.find(i => i.name === name);
if (!item) {
  problems.push(`registry.json has no item named "${name}"`);
} else {
  if (item.type !== 'registry:ui') {
    problems.push(
      `registry item "${name}" is ${item.type}, expected registry:ui`,
    );
  }
  if (!item.files?.some(f => f.path === uiFile)) {
    problems.push(`registry item "${name}" does not list ${uiFile}`);
  }
}

const codeConnectDir = path.join(root, 'code-connect');
const mappings = fs.existsSync(codeConnectDir)
  ? fs
      .readdirSync(codeConnectDir)
      .filter(
        file =>
          file.startsWith(`${name}.figma.`) || file.startsWith(`${name}-`),
      )
  : [];
if (!mappings.some(file => file.endsWith('.figma.ts'))) {
  problems.push(`no code-connect/${name}*.figma.ts template`);
}
const deprecated = mappings.filter(m => m.endsWith('.figma.tsx'));
for (const file of deprecated) {
  problems.push(
    `${rel(path.join(codeConnectDir, file))} uses the deprecated .figma.tsx style`,
  );
}

if (problems.length) {
  console.error(`check:component ${name} failed:`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(`check:component ${name}: ok`);
