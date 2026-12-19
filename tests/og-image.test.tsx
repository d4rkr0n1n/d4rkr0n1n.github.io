import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { expect, test, vi } from "vitest";
import { metadata } from "@/app/layout";
import { GET, dynamic } from "@/app/og.png/route";

vi.mock("next/font/google", () => ({ DM_Mono: () => ({}), Space_Grotesk: () => ({}) }));
// The real ImageResponse can download fonts, so only what it is asked to draw is checked here.
const ImageResponse = vi.hoisted(() => vi.fn(class {}));
vi.mock("next/og", () => ({ ImageResponse }));

test("the link-preview image is static and has the size the metadata promises", () => {
  GET();
  const [image, size] = ImageResponse.mock.calls[0] as unknown as [ReactElement, { width: number; height: number }];
  const [{ width, height }] = metadata.openGraph!.images as { width: number; height: number }[];
  expect(dynamic).toBe("force-static");
  expect(size).toEqual({ width, height });
  expect(render(image).container.textContent).toContain("FORWARD DEPLOYED ENGINEER");
});
