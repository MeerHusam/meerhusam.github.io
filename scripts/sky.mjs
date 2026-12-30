// Bake the two star fields once instead of painting thousands of arcs on each device.
// One more point, the illuminated marker, travels around the moon during playback.
import sharp from "sharp";

await sharp("public/astra/night.webp")
  .extract({ left: 0, top: 540, width: 1920, height: 540 })
  .resize(960)
  .webp({ quality: 76 })
  .toFile("public/astra/horizon.webp");

for (const [name, w, h] of [
  ["wide", 1440, 900],
  ["tall", 412, 860],
]) {
  let seed = 72;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${2 * w}" height="${2 * h}">`;
  for (let i = 0; i < 6235; i++) {
    const x = rand();
    const y = (i % 2 ? rand() : Math.abs(0.94 - x * 0.86 + (rand() + rand() + rand() - 1.5) * 0.33)) % 1;
    const r = (0.35 + rand() ** 6 * 0.8 + (rand() < 0.01 ? 1 : 0)) * Math.min(1, Math.sqrt(w / 850));
    const color = rand() < 0.23 ? "#ffdaaa" : "#deebff";
    const opacity = (0.23 + rand() * 0.75) * Math.min(1, r);
    const circle = (radius, alpha) =>
      `<circle cx="${x * w}" cy="${y * h}" r="${radius}" fill="${color}" opacity="${alpha}"/>`;
    if (r > 1.2) for (let j = 1; j < 9; j++) svg += circle(j * r, 0.12 / j);
    svg += circle(r, opacity);
  }
  await sharp(Buffer.from(svg + "</svg>"))
    .resize(name === "tall" ? 515 : 1800)
    .webp(name === "tall" ? { quality: 28, alphaQuality: 22 } : { quality: 55, alphaQuality: 36 })
    .toFile("public/astra/stars-" + name + ".webp");
}

// The moon in the mobile dial is at most 189 CSS pixels wide.
for (let frame = 0; frame < 30; frame++) {
  await sharp(`public/moon/${frame}.webp`)
    .resize(384)
    .webp({ quality: 80 })
    .toFile(`public/astra/moon/${frame}.webp`);
}
