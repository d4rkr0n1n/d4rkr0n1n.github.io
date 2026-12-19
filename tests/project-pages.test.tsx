import type { Metadata } from "next";
import { render, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { expect, test, vi } from "vitest";

type Page = { default: () => Promise<ReactElement>; metadata: Metadata };
// Every page folder is picked up, so a new project page is tested without touching this file.
const pages = Object.entries(import.meta.glob<Page>("../app/projects/*/page.tsx", { eager: true }))
  .map(([path, page]) => ({ slug: path.split("/").at(-2)!, page }));

test("project pages are found", () => {
  expect(pages.length).toBeGreaterThan(0);
});

test.each(pages)("$slug renders the README without repeating its title", async ({ slug, page }) => {
  const fetchMock = vi.fn(async () => new Response("# Repo title\n\nBody text from the README."));
  vi.stubGlobal("fetch", fetchMock);
  render(await page.default());
  expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining(`/${slug}/`), expect.anything());
  expect(screen.getByText("Body text from the README.")).toBeTruthy();
  expect(screen.queryByText("Repo title")).toBeNull();
});

test.each(pages)("$slug fails the build when the README can't be fetched", async ({ page }) => {
  vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status: 404 })));
  await expect(page.default()).rejects.toThrow("404");
});

test.each(pages)("$slug has its own link preview", ({ slug, page: { metadata } }) => {
  expect(metadata.alternates?.canonical).toBe(`/projects/${slug}`);
  expect(metadata.openGraph?.url).toBe(`/projects/${slug}`);
  expect(metadata.twitter?.title).toBe(metadata.openGraph?.title);
  expect(metadata.twitter?.description).toBe(metadata.description);
});
