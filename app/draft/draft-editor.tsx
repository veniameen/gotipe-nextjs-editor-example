"use client";

import { Editor } from "@/components/editor";
import { type Document, type GoTipeEditor, createEditor, decodeDocument } from "@gotipe/core";
import { FullPreset } from "@gotipe/core/presets";
import Link from "next/link";
import { useEffect, useState } from "react";

interface DraftProps {
  initialContent: Document | string;
  storageKey?: string;
  previous?: { storageKey: string; href: string; label: string; current: string };
}

// Read once before mounting Editor. A damaged draft must never be replaced by the sample.
async function readDraft(storageKey: string, previousKey?: string) {
  const raw = sessionStorage.getItem(storageKey);
  if (raw === null) {
    if (previousKey && sessionStorage.getItem(previousKey) !== null) return "choose" as const;
    return null;
  }
  const draft = decodeDocument(JSON.parse(raw));
  // Decoding checks shape and IDs. Check block types against the same schema as Editor.
  const check = await createEditor({ extensions: [FullPreset], engine: "js" });
  try {
    if (!check.validate(draft)) throw new Error("Unsupported draft");
    return draft;
  } finally {
    check.destroy();
  }
}

export function DraftEditor({ storageKey = "gotipe:nextjs:sample:v1", ...props }: DraftProps) {
  // A different document or revision must start with a fresh editor and history.
  return <SessionDraft key={storageKey} storageKey={storageKey} {...props} />;
}

function SessionDraft({
  initialContent,
  storageKey,
  previous,
}: DraftProps & { storageKey: string }) {
  const [draft, setDraft] = useState<Document | null | "failed" | "choose">();
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    let active = true;
    readDraft(storageKey, previous?.storageKey).then(
      (saved) => {
        if (active) setDraft(saved);
      },
      () => {
        if (active) setDraft("failed");
      },
    );
    return () => {
      active = false;
    };
  }, [storageKey, previous?.storageKey]);

  function save(editor: GoTipeEditor) {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(editor.getJSON()));
      setSaveFailed(false);
    } catch {
      setSaveFailed(true);
    }
  }

  if (draft === undefined) return null;
  if (draft === "choose" && previous) {
    return (
      <section className="review decision" aria-labelledby="draft-choice">
        <h2 id="draft-choice">Which version do you want to open?</h2>
        <p>
          This tab has a draft of {previous.label}. The server has a new version. Each version keeps
          its own edits.
        </p>
        <div>
          <Link href={previous.href}>Return to my {previous.label} draft</Link>
          <button type="button" onClick={() => setDraft(null)}>
            Open {previous.current}
          </button>
        </div>
      </section>
    );
  }
  if (draft === "failed" || draft === "choose") {
    return <p role="alert">Could not open the draft. Check tab storage before trying again.</p>;
  }
  return (
    <>
      {saveFailed && <p role="alert">Could not save this edit. Copy your text before reloading.</p>}
      <Editor initialContent={draft ?? initialContent} onChange={save} />
    </>
  );
}
