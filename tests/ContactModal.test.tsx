import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { ContactModal } from "@/components/ContactModal";

test("renders nothing while closed", () => {
  const { container } = render(<ContactModal open={false} onClose={() => {}} />);
  expect(container.childElementCount).toBe(0);
});

test("closes on Escape, the close button and a backdrop click, but not on a click inside", async () => {
  const onClose = vi.fn();
  render(<ContactModal open onClose={onClose} />);
  const dialog = screen.getByRole("dialog");
  await userEvent.click(dialog);
  expect(onClose).toHaveBeenCalledTimes(0);
  await userEvent.keyboard("{Escape}");
  expect(onClose).toHaveBeenCalledTimes(1);
  await userEvent.click(screen.getByLabelText("Close contact dialog"));
  expect(onClose).toHaveBeenCalledTimes(2);
  await userEvent.click(dialog.parentElement!);
  expect(onClose).toHaveBeenCalledTimes(3);
});

test("keeps Tab focus inside the dialog", async () => {
  render(<ContactModal open onClose={() => {}} />);
  const close = screen.getByLabelText("Close contact dialog");
  const links = screen.getAllByRole("link");
  expect(document.activeElement).toBe(close);
  await userEvent.tab({ shift: true });
  expect(document.activeElement).toBe(links[links.length - 1]);
  await userEvent.tab();
  expect(document.activeElement).toBe(close);
});

test("locks page scrolling while open and restores it and the focus on close", () => {
  const ui = (open: boolean) => <><button>opener</button><ContactModal open={open} onClose={() => {}} /></>;
  const { rerender } = render(ui(false));
  const opener = screen.getByText("opener");
  opener.focus();
  rerender(ui(true));
  expect(document.body.style.overflow).toBe("hidden");
  rerender(ui(false));
  expect(document.body.style.overflow).toBe("");
  expect(document.activeElement).toBe(opener);
});
