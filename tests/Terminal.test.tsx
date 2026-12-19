import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Terminal } from "@/components/Terminal";

async function run(command: string) {
  await userEvent.type(screen.getByLabelText("Terminal command"), `${command}{Enter}`);
  return screen.getByRole("log").textContent;
}

test("help lists commands, and every listed command works", async () => {
  render(<Terminal />);
  const output = await run("help");
  const listed = output!.match(/Available: ([a-z, ]+)/)![1].split(", ");
  expect(listed).toContain("projects");
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  for (const command of listed) expect(await run(command)).not.toContain("command not found");
});

test("commands ignore case and surrounding spaces", async () => {
  render(<Terminal />);
  expect(await run("  SUDO ")).toContain("Access denied.");
});

test("an unknown command says so", async () => {
  render(<Terminal />);
  expect(await run("frobnicate")).toContain("command not found: frobnicate. Try 'help'.");
});

test("clear empties the history", async () => {
  render(<Terminal />);
  await run("about");
  expect(await run("clear")).not.toContain("Forward Deployed Engineer");
  expect(screen.getByRole("log").querySelectorAll("p")).toHaveLength(0);
});

test("resume downloads the PDF", async () => {
  const clicked: string[] = [];
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
    if (this.hasAttribute("download")) clicked.push(this.getAttribute("href")!);
  });
  render(<Terminal />);
  expect(await run("resume")).toContain("download started");
  expect(clicked).toEqual(["/resume/Mridul_Roy_Resume.pdf"]);
});
