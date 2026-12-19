import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// jsdom has no element scrolling; the terminal calls scrollTo after every command.
Element.prototype.scrollTo = vi.fn() as unknown as typeof Element.prototype.scrollTo;

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
