import React, { useEffect, useRef } from "react";

// Renders a fixed overlay that lights up the background circuit traces near the pointer.
export default function CircuitGlow() {
  const glowRef = useRef(null);

  useEffect(() => {
    const el = glowRef.current;
    if (!el) return;

    let frameId = null;

    // Update CSS custom properties --x and --y inside requestAnimationFrame for smooth tracking.
    const handlePointerMove = (e) => {
      const { clientX, clientY } = e;

      if (frameId !== null) {
        cancelAnimationFrame(frameId);
      }

      frameId = requestAnimationFrame(() => {
        el.style.setProperty("--x", `${clientX}px`);
        el.style.setProperty("--y", `${clientY}px`);
        frameId = null;
      });
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    // Remove the listener and cancel any pending frame when unmounting.
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      if (frameId !== null) {
        cancelAnimationFrame(frameId);
      }
    };
  }, []);

  return <div ref={glowRef} className="circuit-glow" aria-hidden="true" />;
}

