// Symlink every .agents/skills/<name> into .claude/skills/<name>.
// Source of truth stays in .agents/skills; .claude/ is gitignored.
// Runs in `prepare`, so it must never fail `npm install`: every problem is a warning.
import fs from 'node:fs';
import path from 'node:path';

const src = path.resolve('.agents/skills');
const dest = path.resolve('.claude/skills');

function warn(message, error) {
  console.warn(`skills:link: ${message} (${error?.code ?? error?.message})`);
}

function linkSkill(name) {
  const link = path.join(dest, name);
  const target = path.join(src, name);
  try {
    const existing = fs.lstatSync(link, { throwIfNoEntry: false });
    if (existing && !existing.isSymbolicLink()) {
      console.warn(
        `skills:link: skipped ${link} (exists and is not a symlink)`,
      );
      return;
    }
    // Only existing symlinks/junctions reach here; rmSync removes the link, not its target.
    if (existing) fs.rmSync(link, { force: true });
    // Windows: junctions need no elevated privileges but require an absolute target.
    if (process.platform === 'win32') fs.symlinkSync(target, link, 'junction');
    else fs.symlinkSync(path.relative(dest, target), link, 'dir');
  } catch (error) {
    warn(`could not link ${link}`, error);
  }
}

try {
  if (fs.existsSync(src)) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
      if (entry.isDirectory()) linkSkill(entry.name);
    }
  }
} catch (error) {
  warn(`could not set up ${dest}`, error);
}
