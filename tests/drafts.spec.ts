import { expect, test, type Page } from "@playwright/test";

const draft = "gotipe:nextjs:sample:v1";
const plan = 'gotipe:nextjs:review:["plan",1]';
const update = 'gotipe:nextjs:review:["plan",2]';
const notes = 'gotipe:nextjs:review:["notes",1]';

function stored(page: Page, key: string) {
  return page.evaluate((k) => sessionStorage.getItem(k), key);
}

async function append(page: Page, initial: string, suffix: string, key: string) {
  await page.getByText(initial, { exact: true }).click();
  await page.keyboard.press("End");
  await page.keyboard.type(suffix);
  await expect(page.getByText(initial + suffix, { exact: true })).toBeVisible();
  await expect.poll(() => stored(page, key)).toContain(initial + suffix);
}

async function follow(page: Page, name: string) {
  await page.getByRole("link", { name, exact: true }).click();
}

test("a link with an opener copies a draft once, independent tabs start fresh", async ({
  page,
  context,
}) => {
  await page.goto("draft/");
  await append(page, "Draft A", "1", draft);
  await page.reload();
  await expect(page.getByText("Draft A1", { exact: true })).toBeVisible();

  const fresh = await context.newPage();
  await fresh.goto("draft/");
  await expect(fresh.getByText("Draft A", { exact: true })).toBeVisible();

  // Only test same-origin links here. Keep opener access off for untrusted destinations.
  for (const rel of ["opener", "noopener"]) {
    await page.evaluate((value) => {
      const link = document.createElement("a");
      link.textContent = value;
      link.href = location.href;
      link.target = "_blank";
      link.rel = value;
      document.body.prepend(link);
    }, rel);
    const opened = context.waitForEvent("page");
    await follow(page, rel);
    const child = await opened;
    await child.waitForURL(page.url());
    expect(await child.evaluate(() => window.opener !== null)).toBe(rel === "opener");
    const start = rel === "opener" ? "Draft A1" : "Draft A";
    await append(child, start, "2", draft);
    await child.reload();
    await expect(child.getByText(`${start}2`, { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByText("Draft A1", { exact: true })).toBeVisible();
  }
});

test("plan, notes and the server revision keep their own edits", async ({ page }) => {
  await page.goto("review/plan/");
  await append(page, "Ship on Friday", " at noon", plan);
  const old = await stored(page, plan);
  await follow(page, "Notes");
  await expect(page.getByText("Call the team", { exact: true })).toBeVisible();
  await page.reload();
  await append(page, "Call the team", " first", notes);
  const note = await stored(page, notes);
  await follow(page, "Plan v2");
  const choice = page.getByRole("button", { name: "Open Plan v2" });
  await expect(choice).toBeVisible();
  await page.reload();
  await expect(choice).toBeVisible();
  await expect(page.locator(".gotipe-editor")).toHaveCount(0);
  expect(await stored(page, update)).toBeNull();
  await follow(page, "Return to my Plan v1 draft");
  await expect(page.getByText("Ship on Friday at noon", { exact: true })).toBeVisible();
  await follow(page, "Plan v2");
  await choice.click();
  await expect(page.getByText("Ship on Monday", { exact: true })).toBeVisible();
  expect(await stored(page, update)).toBeNull();
  await append(page, "Ship on Monday", " at six", update);
  const latest = await stored(page, update);
  for (const [label, expected] of [
    ["Notes", "Call the team first"],
    ["Plan v1", "Ship on Friday at noon"],
    ["Plan v2", "Ship on Monday at six"],
  ]) {
    await follow(page, label);
    await expect(page.getByText(expected, { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByText(expected, { exact: true })).toBeVisible();
  }
  expect(await stored(page, plan)).toBe(old);
  expect(await stored(page, notes)).toBe(note);
  expect(await stored(page, update)).toBe(latest);
});

test("no older draft opens the current server version without a prompt", async ({ page }) => {
  await page.goto("review/update/");
  await expect(page.getByText("Ship on Monday", { exact: true })).toBeVisible();
  expect(await stored(page, update)).toBeNull();
});

test("a damaged draft stays untouched and does not block another document", async ({ page }) => {
  await page.goto("review/notes/");
  await page.evaluate((key) => sessionStorage.setItem(key, "broken"), plan);
  await follow(page, "Plan v1");
  await expect(page.getByRole("main").getByRole("alert")).toContainText("Could not open");
  await expect(page.locator(".gotipe-editor")).toHaveCount(0);
  await follow(page, "Notes");
  await expect(page.getByText("Call the team", { exact: true })).toBeVisible();
  expect(await stored(page, plan)).toBe("broken");
});

test("a failed write keeps the edit visible and the previous save intact", async ({ page }) => {
  await page.goto("draft/");
  await append(page, "Draft A", "1", draft);
  const before = await stored(page, draft);
  await page.evaluate((blockedKey) => {
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === blockedKey) throw new DOMException("Full", "QuotaExceededError");
      return set.call(this, key, value);
    };
  }, draft);
  await page.keyboard.type("2");
  await expect(page.getByRole("main").getByRole("alert")).toContainText("Could not save");
  await expect(page.getByText("Draft A12", { exact: true })).toBeVisible();
  expect(await stored(page, draft)).toBe(before);
});
