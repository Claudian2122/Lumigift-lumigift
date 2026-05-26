import { useCallback } from "react";
import confetti from "canvas-confetti";

/**
 * Returns a `fire` function that triggers a 3-5 second confetti burst.
 * Silently no-ops when the user has prefers-reduced-motion enabled.
 */
export function useConfetti() {
  const fire = useCallback(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const end = Date.now() + 4000; // 4 s burst

    const frame = () => {
      confetti({
        particleCount: 6,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        disableForReducedMotion: true,
      });
      confetti({
        particleCount: 6,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        disableForReducedMotion: true,
      });

      if (Date.now() < end) requestAnimationFrame(frame);
    };

    requestAnimationFrame(frame);
  }, []);

  return { fire };
}
