import { existsSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import RootLayout, { metadata } from "@/app/layout";

// next/font only works inside the Next.js compiler.
vi.mock("next/font/google", () => ({ DM_Mono: () => ({ variable: "mono-font" }), Space_Grotesk: () => ({ variable: "sans-font" }) }));

test("the layout sets the language, both fonts and the page content", () => {
  const html = new DOMParser().parseFromString(renderToStaticMarkup(<RootLayout><p>content</p></RootLayout>), "text/html");
  expect(html.documentElement.lang).toBe("en");
  expect(html.body.classList.contains("mono-font")).toBe(true);
  expect(html.body.classList.contains("sans-font")).toBe(true);
  expect(html.body.textContent).toBe("content");
});

test("link previews point at an image route that exists", () => {
  const images = [metadata.openGraph?.images, metadata.twitter?.images].flat() as { url: string }[];
  expect(images).toHaveLength(2);
  for (const { url } of images) expect(existsSync(`app${url}/route.tsx`), url).toBe(true);
});
