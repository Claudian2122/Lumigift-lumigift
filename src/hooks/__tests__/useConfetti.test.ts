/**
 * @jest-environment jsdom
 */

jest.mock("canvas-confetti", () => jest.fn());

import { renderHook, act } from "@testing-library/react";
import confetti from "canvas-confetti";
import { useConfetti } from "@/hooks/useConfetti";

const mockConfetti = confetti as unknown as jest.Mock;

beforeEach(() => {
  mockConfetti.mockClear();
  // Only execute the first rAF callback; subsequent calls are no-ops (stops recursion)
  let calls = 0;
  jest.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
    if (calls++ === 0) cb(performance.now());
    return calls;
  });
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: jest.fn().mockReturnValue({ matches: false }),
  });
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("useConfetti", () => {
  it("fires confetti from both sides when motion is allowed", () => {
    const { result } = renderHook(() => useConfetti());
    act(() => result.current.fire());
    expect(mockConfetti).toHaveBeenCalledTimes(2);
    expect(mockConfetti).toHaveBeenCalledWith(expect.objectContaining({ origin: { x: 0 } }));
    expect(mockConfetti).toHaveBeenCalledWith(expect.objectContaining({ origin: { x: 1 } }));
  });

  it("does not fire when prefers-reduced-motion is set", () => {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: jest.fn().mockReturnValue({ matches: true }),
    });
    const { result } = renderHook(() => useConfetti());
    act(() => result.current.fire());
    expect(mockConfetti).not.toHaveBeenCalled();
  });

  it("passes disableForReducedMotion: true to canvas-confetti", () => {
    const { result } = renderHook(() => useConfetti());
    act(() => result.current.fire());
    expect(mockConfetti).toHaveBeenCalledWith(
      expect.objectContaining({ disableForReducedMotion: true })
    );
  });
});
