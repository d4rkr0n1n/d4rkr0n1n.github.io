import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Markdown } from "@/components/Markdown";

const show = (markdown: string) => render(<Markdown repo="owner/name" branch="trunk">{markdown}</Markdown>);

test("relative links point at the source repo and open in a new tab", () => {
  show("[license](./LICENSE)");
  const link = screen.getByRole("link", { name: "license" });
  expect(link.getAttribute("href")).toBe("https://github.com/owner/name/blob/trunk/LICENSE");
  expect(link.getAttribute("target")).toBe("_blank");
  expect(link.getAttribute("rel")).toBe("noopener noreferrer");
});

test("relative images load from the raw source repo", () => {
  show("![shot](docs/x.png)");
  expect(screen.getByAltText("shot").getAttribute("src")).toBe("https://raw.githubusercontent.com/owner/name/trunk/docs/x.png");
});

test("absolute links are unchanged and anchors stay on the page", () => {
  show("[site](https://example.com/a) [section](#setup)");
  expect(screen.getByRole("link", { name: "site" }).getAttribute("href")).toBe("https://example.com/a");
  const anchor = screen.getByRole("link", { name: "section" });
  expect(anchor.getAttribute("href")).toBe("#setup");
  expect(anchor.hasAttribute("target")).toBe(false);
});

test("code blocks show their language and keep every line", () => {
  const { container } = show("```bash\n$ npm ci\nnpm test\n```");
  expect(screen.getByText("bash")).toBeTruthy();
  expect(container.querySelector("pre")!.textContent).toBe("$ npm ci\nnpm test");
});
