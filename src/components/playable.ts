import { type RefObject, useEffect, useRef } from "react";
import { AYAAT, dome, type Motion, NEVER, type Sky } from "./dome";
import { calm } from "./moving";

/** Every star lit. */
export const night = (): Sky => ({ out: new Float32Array(AYAAT).fill(NEVER), one: -1, warm: NEVER, rise: NEVER, seat: [0, 0.6] });

/** Draws the stars while they're on screen. Drag to turn the sky, flick and it keeps going.
    Put what it returns on the element people touch. */
export function usePlayableSky(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  skyRef: RefObject<Sky>,
  beganRef: RefObject<number>,
  loudRef?: RefObject<number>, // a voice, 0 to 1
) {
  const hand = useRef({ x: 0, y: 0, dragged: 0, held: false, over: false });

  useEffect(() => {
    const el = canvasRef.current!;
    const draw = dome(el);
    if (!draw) {
      el.dataset.fallback = "";
      beganRef.current = performance.now();
      return;
    }
    const motion: Motion = { turn: 0, voice: 0, hand: [0, 0, 0] };
    let spin = 0, frame = 0, before = performance.now();
    beganRef.current = before;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const passed = Math.min(0.1, (now - before) / 1000) || 0.001;
      before = now;
      const { x, y, dragged, held, over } = hand.current;
      hand.current.dragged = 0;
      if (held) spin += (dragged / passed - spin) * 0.3;
      else spin *= Math.exp(-passed * 1.6); // let go, and it coasts to a stop
      motion.turn += held ? dragged : spin * passed;
      const near = (rate: number) => 1 - Math.exp(-passed * rate);
      motion.hand[0] += (x - motion.hand[0]) * near(14);
      motion.hand[1] += (y - motion.hand[1]) * near(14);
      motion.hand[2] += ((held ? 1 : over ? 0.6 : 0) - motion.hand[2]) * near(held ? 10 : 3);
      const reduced = calm();
      if (!reduced) {
        motion.voice += ((loudRef?.current ?? 0) - motion.voice) * near(7);
        motion.turn += held ? 0 : passed * (0.07 + motion.voice * 0.25);
      }
      // Settle the star positions immediately when reduced motion is requested.
      draw?.(skyRef.current, (now - beganRef.current) / 1000 + (reduced ? 7 : 0), reduced ? 0 : now / 1000, motion);
    };
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (e.isIntersecting) frame = requestAnimationFrame(tick);
    });
    seen.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
    };
  }, [canvasRef, skyRef, beganRef, loudRef]);

  function touch(e: React.PointerEvent, held: boolean) {
    const now = hand.current;
    const box = canvasRef.current!.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 2 - 1;
    const y = 1 - ((e.clientY - box.top) / box.height) * 2;
    if (held && now.held) now.dragged += (x - now.x) * 0.8;
    Object.assign(now, { x, y, held, over: e.pointerType === "mouse" });
  }

  return {
    onPointerDown: (e: React.PointerEvent) => touch(e, true),
    onPointerMove: (e: React.PointerEvent) => touch(e, hand.current.held),
    onPointerUp: (e: React.PointerEvent) => touch(e, false),
    onPointerCancel: (e: React.PointerEvent) => touch(e, false),
    onPointerLeave: () => void Object.assign(hand.current, { held: false, over: false }),
  };
}
