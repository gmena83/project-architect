"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, useSpring } from "framer-motion";

/**
 * CustomCursor — Flynn.dude Cursor
 * Per UI.md §1: 6px cyan dot + 28px lag-follow ring
 * Only shown on non-touch devices
 */

export function CustomCursor() {
  const [visible, setVisible] = useState(false);
  const [isTouch, setIsTouch] = useState(false);

  // Springs for the dot (fast follow)
  const dotX = useSpring(0, { stiffness: 800, damping: 40 });
  const dotY = useSpring(0, { stiffness: 800, damping: 40 });

  // Springs for the ring (lag follow)
  const ringX = useSpring(0, { stiffness: 150, damping: 20 });
  const ringY = useSpring(0, { stiffness: 150, damping: 20 });

  const handleMove = useCallback(
    (e: MouseEvent) => {
      dotX.set(e.clientX);
      dotY.set(e.clientY);
      ringX.set(e.clientX);
      ringY.set(e.clientY);
      if (!visible) setVisible(true);
    },
    [dotX, dotY, ringX, ringY, visible]
  );

  useEffect(() => {
    // Detect touch devices
    if ("ontouchstart" in window || navigator.maxTouchPoints > 0) {
      setIsTouch(true);
      return;
    }

    window.addEventListener("mousemove", handleMove);
    document.body.classList.add("cursor-zen");

    return () => {
      window.removeEventListener("mousemove", handleMove);
      document.body.classList.remove("cursor-zen");
    };
  }, [handleMove]);

  if (isTouch || !visible) return null;

  return (
    <>
      {/* Dot — 6px, fast follow */}
      <motion.div
        className="cursor-dot"
        style={{ left: dotX, top: dotY }}
      />
      {/* Ring — 28px, lag follow */}
      <motion.div
        className="cursor-ring"
        style={{ left: ringX, top: ringY }}
      />
    </>
  );
}
