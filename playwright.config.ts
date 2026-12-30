import { defineConfig } from "@playwright/test";

const baseURL = process.env.TEST_BASE_URL || "http://127.0.0.1:3487/";

export default defineConfig({
  testDir: "./tests",
  use: { baseURL, browserName: "chromium", headless: true },
  webServer: process.env.TEST_BASE_URL
    ? undefined
    : {
        command: "npm start -- --hostname 127.0.0.1 --port 3487",
        url: baseURL,
      },
});
