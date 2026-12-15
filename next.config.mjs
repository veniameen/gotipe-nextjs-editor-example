import { fileURLToPath } from "node:url";

// The public preview is hosted in a subdirectory. A local app uses the normal Next.js routes.
const preview = process.env.GOTIPE_PAGES_BUILD === "1";

/** @type {import("next").NextConfig} */
const config = {
  turbopack: { root: fileURLToPath(new URL(".", import.meta.url)) },
  ...(preview && {
    output: "export",
    basePath: "/gotipe-nextjs-editor-example",
    trailingSlash: true,
  }),
};

export default config;
