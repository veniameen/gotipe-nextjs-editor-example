import Link from "next/link";
import { notFound } from "next/navigation";
import { DraftEditor } from "../../draft/draft-editor";
import "./review.css";

// Static snapshots stand in for two documents returned by your server.
const samples = [
  { path: "plan", label: "Plan v1", id: "plan", revision: 1, html: "<p>Ship on Friday</p>" },
  { path: "notes", label: "Notes", id: "notes", revision: 1, html: "<p>Call the team</p>" },
  { path: "update", label: "Plan v2", id: "plan", revision: 2, html: "<p>Ship on Monday</p>" },
];

function keyFor({ id, revision }: (typeof samples)[number]) {
  return `gotipe:nextjs:review:${JSON.stringify([id, revision])}`;
}

export function generateStaticParams() {
  return samples.map(({ path }) => ({ sample: path }));
}

export default async function ReviewPage({ params }: { params: Promise<{ sample: string }> }) {
  const { sample } = await params;
  const current = samples.find(({ path }) => path === sample);
  if (!current) notFound();
  const previous = samples.find(
    ({ id, revision }) => id === current.id && revision === current.revision - 1,
  );

  return (
    <main>
      <header className="review">
        <h1>Drafts in this tab</h1>
        <p>Use sample text only. Edit Plan v1, open Notes, then try Plan v2.</p>
        <nav aria-label="Sample documents">
          {samples.map(({ path, label }) => (
            <Link
              key={path}
              href={`/review/${path}`}
              aria-current={path === sample ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
      </header>
      <DraftEditor
        storageKey={keyFor(current)}
        initialContent={current.html}
        previous={
          previous && {
            storageKey: keyFor(previous),
            href: `/review/${previous.path}`,
            label: previous.label,
            current: current.label,
          }
        }
      />
    </main>
  );
}
