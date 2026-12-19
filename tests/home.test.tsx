import { existsSync, readdirSync } from "node:fs";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import Home from "@/app/page";

const pages = readdirSync("app/projects").filter((name) => existsSync(`app/projects/${name}/page.tsx`)).map((name) => `/projects/${name}`).sort();

afterEach(() => { vi.useRealTimers(); });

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

test("the phone menu opens, and closes after choosing any link", async () => {
  render(<Home />);
  const toggle = screen.getByRole("button", { name: "Toggle menu" });
  const menu = () => screen.queryByRole("navigation", { name: "Mobile navigation" });
  expect(menu()).toBeNull();
  await userEvent.click(toggle);
  const count = menu()!.querySelectorAll("a").length;
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    if (!menu()) await userEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    const link = menu()!.querySelectorAll("a")[i];
    link.addEventListener("click", (e) => e.preventDefault()); // jsdom can't navigate
    await userEvent.click(link);
    expect(menu(), link.outerHTML).toBeNull();
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
  }
});

test("COPY EMAIL copies the address shown in the email link, then resets", async () => {
  vi.useFakeTimers();
  const writeText = vi.fn(async () => {});
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  render(<Home />);
  const address = screen.getByRole("link", { name: /SEND AN EMAIL/ }).getAttribute("href")!.replace("mailto:", "");
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "COPY EMAIL" })); });
  expect(writeText).toHaveBeenCalledWith(address);
  expect(screen.getByRole("button", { name: "COPIED TO CLIPBOARD" })).toBeTruthy();
  act(() => { vi.advanceTimersByTime(2000); });
  expect(screen.getByRole("button", { name: "COPY EMAIL" })).toBeTruthy();
});

test("COPY EMAIL opens the mail app when the clipboard is blocked", async () => {
  const location = { href: "" };
  vi.stubGlobal("navigator", { clipboard: { writeText: async () => { throw new Error("blocked"); } } });
  vi.stubGlobal("location", location);
  render(<Home />);
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "COPY EMAIL" })); });
  expect(location.href).toBe(screen.getByRole("link", { name: /SEND AN EMAIL/ }).getAttribute("href"));
  expect(screen.queryByRole("button", { name: "COPIED TO CLIPBOARD" })).toBeNull();
});
