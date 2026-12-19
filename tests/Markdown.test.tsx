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

test("the page keeps a single h1: README headings start at h2", () => {
  show("# One\n\n## Two\n\n### Three");
  expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
  expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual(["One", "##Two"]);
  expect(screen.getByRole("heading", { level: 3 }).textContent).toBe("Three");
});

test("lists, emphasis, inline code, quotes and rules keep their meaning", () => {
  const { container } = show("- a\n- b\n\n1. first\n\n**bold** and `npm ci`\n\n> quoted\n\n---");
  expect(container.querySelectorAll("ul > li")).toHaveLength(2);
  expect(container.querySelector("ol > li")!.textContent).toBe("first");
  expect(container.querySelector("strong")!.textContent).toBe("bold");
  expect(container.querySelector("p > code")!.textContent).toBe("npm ci");
  expect(container.querySelector("blockquote")!.textContent!.trim()).toBe("quoted");
  expect(screen.getByRole("separator")).toBeTruthy();
});

test("GitHub tables render with header and body cells", () => {
  show("| Name | Value |\n|---|---|\n| PORT | 8080 |");
  expect(screen.getAllByRole("columnheader").map((c) => c.textContent)).toEqual(["Name", "Value"]);
  expect(screen.getAllByRole("cell").map((c) => c.textContent)).toEqual(["PORT", "8080"]);
});

test("a code block without a language is labelled as text", () => {
  show("```\nplain\n```");
  expect(screen.getByText("text")).toBeTruthy();
});
