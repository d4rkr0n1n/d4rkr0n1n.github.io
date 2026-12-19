import { existsSync, readdirSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import Home from "@/app/page";

const pages = readdirSync("app/projects").filter((name) => existsSync(`app/projects/${name}/page.tsx`)).map((name) => `/projects/${name}`).sort();

test("the project cards link to every project page, and to no missing page", () => {
  const { container } = render(<Home />);
  const linked = [...container.querySelectorAll('a[href^="/projects/"]')].map((a) => a.getAttribute("href")!);
  expect(linked.sort()).toEqual(pages);
});

test("the terminal lists the same project pages", async () => {
  render(<Home />);
  await userEvent.type(screen.getByLabelText("Terminal command"), "projects{Enter}");
  expect(screen.getByRole("log").textContent!.match(/\/projects\/[a-z-]+?(?=\d|\$|$)/g)!.sort()).toEqual(pages);
});

test("external links open safely in a new tab", () => {
  const { container } = render(<Home />);
  const external = [...container.querySelectorAll('a[href^="http"]')];
  expect(external.length).toBeGreaterThan(0);
  for (const a of external) {
    expect(a.getAttribute("target"), a.outerHTML).toBe("_blank");
    expect(a.getAttribute("rel"), a.outerHTML).toBe("noopener noreferrer");
  }
});

test("in-page links have a matching section, and downloads exist", () => {
  const { container } = render(<Home />);
  for (const a of container.querySelectorAll('a[href^="#"]')) expect(container.querySelector(a.getAttribute("href")!), a.outerHTML).not.toBeNull();
  for (const a of container.querySelectorAll("a[download]")) expect(existsSync(`public${a.getAttribute("href")}`), a.outerHTML).toBe(true);
});

test("Initiate Contact opens the dialog", async () => {
  render(<Home />);
  expect(screen.queryByRole("dialog")).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: /INITIATE CONTACT/ }));
  expect(screen.getByRole("dialog")).toBeTruthy();
});
