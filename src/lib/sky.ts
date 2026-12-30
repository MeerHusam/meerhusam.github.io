import stars from "./stars.json" with { type: "json" }; // [right ascension°, declination°, magnitude], Yale Bright Star Catalogue

/** Which of the 30 pictures in /public/moon is tonight's: 0 new, 15 full.
    Plain text, because it runs in layout.tsx before the first paint. */
// ponytail: mean month, up to about 14 hours off. One picture at most.
export const moonFrame = "Math.round((Date.now()-Date.UTC(2000,0,6,18,14))/2551442877%1*30)%30";

const rad = Math.PI / 180;
const RIYADH = { lat: 24.71 * rad, lon: 46.68 };

/** The bright stars over Riyadh at a moment, looking south and halfway up.
    x runs to the west, y runs down, 1 unit is about 57° near the middle. */
export function starsOverRiyadh(now: number) {
  const days = now / 86_400_000 - 10957.5; // since noon, 1 January 2000
  const siderealTime = 280.4606 + 360.9856474 * days + RIYADH.lon;
  const { sin, cos } = Math;
  const half = cos(45 * rad);
  return stars.flatMap(([ra, dec, mag]) => {
    const hour = (siderealTime - ra) * rad;
    const d = dec * rad;
    const west = cos(d) * sin(hour);
    const north = sin(d) * cos(RIYADH.lat) - cos(d) * sin(RIYADH.lat) * cos(hour);
    const up = sin(d) * sin(RIYADH.lat) + cos(d) * cos(RIYADH.lat) * cos(hour);
    if (up < 0) return [];
    const k = 2 / (1 + (up - north) * half); // stereographic, so constellations keep their shape
    return [{ x: k * west, y: -k * (up + north) * half, mag }];
  });
}
