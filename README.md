# Next.js block editor with autosave

What happens to a paragraph when you reload a Next.js page? These two routes use the same
[GoTipe](https://github.com/veniameen/gotipe) rich text editor. Only one keeps your edits.

| Try it in your browser | Edit | Reload the same tab |
| --- | --- | --- |
| [Draft](https://veniameen.github.io/gotipe-nextjs-editor-example/draft/) | Type `1` after **Draft A** | **Draft A1** stays |
| [Welcome page](https://veniameen.github.io/gotipe-nextjs-editor-example/) | Add a word to the first paragraph | The original paragraph comes back |

Use sample text only. The draft lives in this tab's `sessionStorage`. Other scripts on the same
origin can read it. There is no server copy. Undo starts fresh after a reload.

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
`Draft A1`. The saved text still wins. Open the local URL in a fresh browser session
to see your new starting paragraph.

[Report a result](https://github.com/veniameen/gotipe/issues/new?template=example_result.yml&title=Next.js%20draft%20reload)
or [ask for integration help](https://github.com/veniameen/gotipe/issues/new?template=integration_help.yml).
Include the route and what happened after reload. These reports are public. Leave out personal
documents, tokens and local paths.

## Licenses

This starter and all its GoTipe packages are [MIT licensed](LICENSE-MIT).
The first MIT versions of `@gotipe/block-editor` and `@gotipe/theme` are 0.1.7.
For an older project, [check the versions in your lockfile](https://github.com/veniameen/gotipe/blob/main/docs-site/resources/licensing.md#check-an-existing-installation).
