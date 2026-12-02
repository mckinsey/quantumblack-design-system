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
  const existing = fs.lstatSync(link, { throwIfNoEntry: false });
  if (existing && !existing.isSymbolicLink()) {
    console.warn(`skills:link: skipped ${link} (exists and is not a symlink)`);
    continue;
  }
  // Only reached for existing symlinks/junctions; rmSync removes the link, not its target.
  if (existing) fs.rmSync(link, { force: true });
  const target = path.join(src, entry.name);
  try {
    // Windows: junctions need no elevated privileges but require an absolute target.
    if (process.platform === 'win32') fs.symlinkSync(target, link, 'junction');
    else fs.symlinkSync(path.relative(dest, target), link, 'dir');
  } catch (error) {
    console.warn(
      `skills:link: could not link ${link} (${error.code ?? error.message})`,
    );
  }
}
