// Symlink every .agents/skills/<name> into .claude/skills/<name>.
// Source of truth stays in .agents/skills; .claude/ is gitignored.
import fs from 'node:fs';
import path from 'node:path';

const src = path.resolve('.agents/skills');
const dest = path.resolve('.claude/skills');

if (!fs.existsSync(src)) process.exit(0);
fs.mkdirSync(dest, { recursive: true });

for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const link = path.join(dest, entry.name);
  fs.rmSync(link, { recursive: true, force: true });
  fs.symlinkSync(path.relative(dest, path.join(src, entry.name)), link, 'dir');
}
