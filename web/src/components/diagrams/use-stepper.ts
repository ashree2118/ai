"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Steps through 0..length-1. Autoplays (looping) while on screen, unless the visitor has
// reduced motion enabled or has paused it themselves.
export function useStepper(length: number, delay = 2200) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const userPaused = useRef(false);
  const reduced = useRef(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    setPlaying(visible && !userPaused.current && !reduced.current);
  }, [visible]);

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setI((n) => (n + 1) % length), delay);
    return () => clearInterval(t);
  }, [playing, length, delay]);

  const toggle = useCallback(() => {
    userPaused.current = playing;
    setPlaying((p) => !p);
  }, [playing]);
  const select = useCallback((n: number) => {
    userPaused.current = true;
    setPlaying(false);
    setI(n);
  }, []);
  const next = useCallback(() => select((i + 1) % length), [select, i, length]);
  const reset = useCallback(() => select(0), [select]);
  const jump = useCallback((n: number) => {
    setI(n);
  }, []);

  return [{ i, playing, toggle, select, next, reset, jump }, ref] as const;
}
