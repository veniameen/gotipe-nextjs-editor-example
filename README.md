# Next.js block editor with autosave

What happens to a paragraph when you reload a Next.js page? Try the same
[GoTipe](https://github.com/veniameen/gotipe) editor with and without a tab draft.

| Try it in your browser | Edit | Reload the same tab |
| --- | --- | --- |
| [Draft](https://veniameen.github.io/gotipe-nextjs-editor-example/draft/) | Type `1` after **Draft A** | **Draft A1** stays |
| [Welcome page](https://veniameen.github.io/gotipe-nextjs-editor-example/) | Add a word to the first paragraph | The original paragraph comes back |

Use sample text only. The draft lives in this tab's `sessionStorage`. Other scripts on the same
origin can read it. There is no server copy. Undo starts fresh after a reload.

## When the server changes the plan

[Watch both drafts survive a reload · 30 seconds](https://veniameen.github.io/gotipe-nextjs-editor-example/media/revisions.mp4)
· [Captions](public/media/revisions.vtt) · AI-assisted walkthrough with captures from the running app.

[Open Plan v1](https://veniameen.github.io/gotipe-nextjs-editor-example/review/plan/) in a fresh tab.
This example uses static pages for two documents and two versions of the plan.

1. Add “ at noon” after “Ship on Friday”. Open **Notes** and reload. The text is still
   “Call the team”. Add “ first”.
2. Open **Plan v2**. The app asks which version to open. Return to your draft to check
   Friday, then open v2 again and choose **Open Plan v2**. This version says “Ship on Monday”.
3. Add “ at six”. Switch between both plans and the notes, reloading each one.
   You should see Friday at noon, Monday at six and the reminder to call the team first.

[The server page](app/review/%5Bsample%5D/page.tsx) pairs each document ID with a revision.
[The wrapper](app/draft/draft-editor.tsx) mounts a new editor for each pair.
If the new revision has no draft yet, the wrapper checks for a draft of the previous revision.
Opening either choice leaves both copies untouched. Typing saves under the active key only.
Once v2 has its own draft it opens directly. The original **Draft** page still uses a single key.

The example checks one prior revision. In an app, scope keys to the signed-in user and
workspace, clear drafts on sign-out and check the server revision again before any write.
This starter has no server write or automatic merge.

### A second tab can start with a copy

Open the same URL independently and compare it with a same-origin link that explicitly
keeps an [opener](https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage).
The latter can inherit a snapshot of the first tab's storage. Further edits are independent.
Use [rel="noopener"](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/noopener)
when opening another tab that should start without that copy.

## Run the template locally

Choose **Use this template** to make your own repository, or clone this one with Node.js 24 installed.

```sh
git clone https://github.com/veniameen/gotipe-nextjs-editor-example.git
cd gotipe-nextjs-editor-example
npm ci
npm run dev
```

Open [localhost:3000/draft](http://localhost:3000/draft) or use the port printed by Next.js.
For a production build, stop the dev server and run `npm run build` followed by `npm start`.

After the production build, stop any server on port 3487. The
[browser tests](tests/drafts.spec.ts) start and stop their own server.

```sh
npx playwright install --only-shell chromium
npm test
```

The tests open independent tabs and same-origin links with and without an opener,
switch documents, exercise both choices and check damaged data and failed saves.

## Where the edit goes

[The server page](app/draft/page.tsx) passes `<p>Draft A</p>` as the starting document.
[The client wrapper](app/draft/draft-editor.tsx) checks the stored JSON before mounting
[the editor](components/editor.tsx). On each change, it writes `editor.getJSON()` to
`gotipe:nextjs:sample:v1`. If a read fails or the stored data is invalid, the wrapper leaves
it alone. If a write fails, copy the visible text before reloading.

Seeing `Event handlers cannot be passed to Client Component props` during prerendering?
In the App Router, define the callback in the client wrapper. Pass serializable data from
the Server Component. [See the two files side by side](https://gotipe.com/docs/frameworks/nextjs/?utm_source=github&utm_medium=referral&utm_campaign=nextjs_draft_reload#why-next-build-fails-with-onchange).

## Try a change

Edit the initial paragraph in `app/draft/page.tsx` and reload the tab where you typed
`Draft A1`. On this single-key route the saved text still wins. Open the local URL in a fresh browser session
to see your new starting paragraph.

[Report a result](https://github.com/veniameen/gotipe/issues/new?template=example_result.yml&title=Next.js%20draft%20reload)
or [ask for integration help](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml).
Include the route and what happened after reload. These reports are public. Leave out personal
documents, tokens and local paths.

## Licenses

This starter and all its GoTipe packages are [MIT licensed](LICENSE-MIT).
The first MIT versions of `@gotipe/block-editor` and `@gotipe/theme` are 0.1.7.
For an older project, [check the versions in your lockfile](https://github.com/veniameen/gotipe/blob/main/docs-site/resources/licensing.md#check-an-existing-installation).
