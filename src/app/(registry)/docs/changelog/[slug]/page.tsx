import { Link, useParams } from 'react-router';

import { MarkdownContent } from '@/components/registry/markdown-docs';
import { Button } from '@/components/ui/button';
import { getChangelogEntry } from '@/lib/changelog';

export default function ChangelogEntryPage() {
  const { slug } = useParams();
  const entry = slug ? getChangelogEntry(slug) : undefined;

  return (
    <main className="bg-surface-base min-h-screen w-full p-5 md:p-10">
      <div className="mx-auto flex w-full max-w-[960px] flex-col gap-6">
        <Button
          variant="ghost"
          render={<Link to="/changelog" />}
          nativeButton={false}
          className="self-start">
          Back to changelog
        </Button>

        {entry ? (
          <article className="flex flex-col gap-4">
            <h1 className="headings-h1-regular text-fg-primary">
              {entry.title}
            </h1>
            {entry.description ? (
              <p className="paragraph-large-primary text-fg-secondary">
                {entry.description}
              </p>
            ) : null}
            <div>
              <MarkdownContent content={entry.body} />
            </div>
          </article>
        ) : (
          <p className="paragraph-regular-primary text-fg-secondary">
            Changelog entry not found.
          </p>
        )}
      </div>
    </main>
  );
}
