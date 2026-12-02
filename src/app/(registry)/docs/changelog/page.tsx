import { Link } from 'react-router';

import { MarkdownContent } from '@/components/registry/markdown-docs';
import {
  latestChangelogEntries,
  olderChangelogEntries,
  splitChangelogTitle,
} from '@/lib/changelog';

export default function ChangelogPage() {
  return (
    <main className="bg-surface-base min-h-screen w-full p-5 md:p-10">
      <div className="mx-auto flex w-full max-w-[1100px] items-start gap-10">
        <div className="flex min-w-0 flex-1 flex-col gap-8">
          <div className="flex flex-col gap-2">
            <h1 className="headings-h1-regular text-fg-primary">Changelog</h1>
            <p className="paragraph-large-primary text-fg-secondary">
              Latest updates and announcements. Components are copied into your
              project, so read each entry to see whether you need to update your
              usage.
            </p>
          </div>

          {latestChangelogEntries.map(entry => (
            <article
              key={entry.slug}
              id={entry.slug}
              className="border-stroke-tertiary flex flex-col gap-4 border-b pb-10">
              <h2 className="headings-h2-regular text-fg-primary">
                <Link to={`/changelog/${entry.slug}`}>{entry.title}</Link>
              </h2>
              <div>
                <MarkdownContent content={entry.body} />
              </div>
            </article>
          ))}

          {olderChangelogEntries.length > 0 ? (
            <section id="more-updates" className="scroll-mt-24">
              <h2 className="headings-h3-semibold text-fg-primary mb-4">
                More Updates
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {olderChangelogEntries.map(entry => {
                  const { label, name } = splitChangelogTitle(entry.title);
                  return (
                    <Link
                      key={entry.slug}
                      to={`/changelog/${entry.slug}`}
                      className="bg-fill-subtle hover:bg-fill-subtle/80 flex flex-col px-4 py-3">
                      <span className="paragraph-small-primary text-fg-tertiary">
                        {label}
                      </span>
                      <span className="paragraph-small-emphasised text-fg-primary">
                        {name}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          ) : null}
        </div>

        <aside className="sticky top-24 hidden w-56 shrink-0 flex-col gap-2 lg:flex">
          <p className="paragraph-small-emphasised text-fg-secondary">
            On This Page
          </p>
          {latestChangelogEntries.map(entry => (
            <a
              key={entry.slug}
              href={`#${entry.slug}`}
              className="paragraph-small-primary text-fg-tertiary hover:text-fg-primary">
              {entry.title}
            </a>
          ))}
          {olderChangelogEntries.length > 0 ? (
            <a
              href="#more-updates"
              className="paragraph-small-primary text-fg-tertiary hover:text-fg-primary">
              More Updates
            </a>
          ) : null}
        </aside>
      </div>
    </main>
  );
}
