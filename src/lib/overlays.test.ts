import { expect, test, vi } from "vitest";
import { overlays } from "@/lib/overlays";

test("voltar fecha só o que foi aberto por último", () => {
  const sheet = vi.fn();
  const question = vi.fn();
  const removeSheet = overlays.add(sheet);
  const removeQuestion = overlays.add(question);
  expect(overlays.closeLast()).toBe(true);
  expect(question).toHaveBeenCalledOnce();
  expect(sheet).not.toHaveBeenCalled();
  removeQuestion();
  overlays.closeLast();
  expect(sheet).toHaveBeenCalledOnce();
  removeSheet();
  expect(overlays.any()).toBe(false);
  expect(overlays.closeLast()).toBe(false);
});
