"use client";

import { useSyncExternalStore } from "react";
import { starsOverRiyadh } from "@/lib/sky";
import { toggleTheme } from "./ThemeSwitch";

/* One path per brightness: a star is a zero-length line with a round cap. */
const sizes = [
  { from: -2, to: 1, width: 4.2 },
  { from: 1, to: 2.2, width: 3 },
  { from: 2.2, to: 3.3, width: 2.2 },
  { from: 3.3, to: 5, width: 1.5 },
];

let paths: string[] | undefined; // worked out once, when the page opens
const tonight = () =>
  (paths ??= sizes.map(({ from, to }) =>
    starsOverRiyadh(Date.now())
      .filter((s) => s.mag >= from && s.mag < to)
      .map((s) => `M${s.x.toFixed(3)} ${s.y.toFixed(3)}h0`)
      .join(""),
  ));
const never = () => () => {};
const none: string[] = [];

/** Tonight's moon, and the stars that are over Riyadh right now. Sits behind what follows it. */
export default function Sky() {
  const stars = useSyncExternalStore(never, tonight, () => none);
  return (
    <div className="sky" aria-hidden>
      <svg viewBox="-1.4 -1.6 2.8 2.8" preserveAspectRatio="xMidYMid slice" className="stars absolute inset-0 size-full stroke-(--star)">
        {stars.map((d, i) => (
          <path key={i} d={d} strokeWidth={sizes[i].width} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      {/* a bigger target for the Day/Night button in the header, which is the one for keyboards */}
      <div className="moon" onClick={toggleTheme} />
    </div>
  );
}
