export type ChangelogEntry = {
  slug: string;
  title: string;
  description: string;
  date: string;
  body: string;
};

const NUMBER_OF_LATEST_ENTRIES = 5;

const files = import.meta.glob('../../docs/changelog/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

function parseEntry(path: string, raw: string): ChangelogEntry | null {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(raw);
  if (!match) return null;

  const meta: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const index = line.indexOf(':');
    if (index === -1) continue;
    meta[line.slice(0, index).trim()] = line.slice(index + 1).trim();
  }

  if (!meta.title || !meta.date) return null;

  return {
    slug: path.split('/').pop()!.replace(/\.md$/, ''),
    title: meta.title,
    description: meta.description ?? '',
    date: meta.date,
    body: match[2].trim(),
  };
}

/** All changelog entries, newest first. */
export const changelogEntries: ChangelogEntry[] = Object.entries(files)
  .map(([path, raw]) => parseEntry(path, raw))
  .filter((entry): entry is ChangelogEntry => entry !== null)
  .sort((a, b) => b.date.localeCompare(a.date));

export const latestChangelogEntries = changelogEntries.slice(
  0,
  NUMBER_OF_LATEST_ENTRIES,
);

export const olderChangelogEntries = changelogEntries.slice(
  NUMBER_OF_LATEST_ENTRIES,
);

export function getChangelogEntry(slug: string): ChangelogEntry | undefined {
  return changelogEntries.find(entry => entry.slug === slug);
}

/** Splits "July 2026 - Title" into its date label and title. */
export function splitChangelogTitle(title: string): {
  label: string;
  name: string;
} {
  const [label, ...rest] = title.split(' - ');
  return rest.length > 0
    ? { label, name: rest.join(' - ') }
    : { label: '', name: title };
}
