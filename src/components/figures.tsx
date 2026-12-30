import Image from "next/image";
import lights from "@/assets/night-lights.webp";
import passage from "@/lib/passage.json";
import { WhenSeen } from "./moving";

const { ar, recitedFrom } = passage.ayah;

/** The whole of 9:72, with the part the khateeb recited in colour. */
export function AyahStrip({ className = "" }: { className?: string }) {
  return (
    <p lang="ar" dir="rtl" className={`font-quran leading-[2.1] text-soft ${className}`}>
      {ar.slice(0, recitedFrom).join(" ")} <span className="text-accent">{ar.slice(recitedFrom).join(" ")}</span>
    </p>
  );
}

const settling = [
  { label: "Waiting for the recogniser’s final text", seconds: 5.7 },
  { label: "My rule: settled after 250 milliseconds", seconds: 1.2, mine: true },
];

/** Seconds behind the khateeb. Each bar takes that long to fill. */
export function LagBars({ lags = settling }: { lags?: { label: string; seconds: number; mine?: boolean }[] }) {
  const longest = Math.max(...lags.map((l) => l.seconds));
  return (
    <WhenSeen className="w-full">
      <dl className="space-y-6">
        {lags.map(({ label, seconds, mine }) => (
          <div key={label}>
            <dt className="text-base text-soft">{label}</dt>
            <dd className="mt-2 flex items-center gap-4">
              <span
                className={`fills h-9 rounded-md forced-color-adjust-none md:h-12 ${mine ? "bg-accent" : "bg-soft/50"}`}
                style={{ width: `${(seconds / longest) * 78}%`, "--s": `${seconds}s` } as React.CSSProperties}
              />
              <span
                className={`after whitespace-nowrap text-2xl font-medium tabular-nums md:text-4xl ${mine ? "text-accent" : ""}`}
                style={{ "--s": `${seconds}s` } as React.CSSProperties}
              >
                {seconds} s
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </WhenSeen>
  );
}

/* Where the two cities fall on the picture, which is 1600 by 1164. */
const bahrain = "1322 973";
const frankfurt = "307 217";
const route = `M${bahrain} C 1180 420, 720 60, ${frankfurt}`;

/** Bahrain to Frankfurt over NASA's picture of the lights at night. */
export function Route() {
  return (
    <WhenSeen className="route relative aspect-[1600/1164] w-[125%] max-w-none -translate-x-[11%] md:w-full md:translate-x-0">
      <Image src={lights} alt="Europe and the Middle East at night from space. A line runs from Bahrain to Frankfurt" sizes="(min-width: 48rem) 100vw, 125vw" className="absolute inset-0 size-full" />
      <svg viewBox="0 0 1600 1164" className="absolute inset-0 size-full" aria-hidden style={{ "--route": `path("${route}")` } as React.CSSProperties}>
        <path d={route} pathLength={1} fill="none" stroke="#edd08a" strokeWidth={3} strokeLinecap="round" className="line" />
        {["Servers", "Storage", "Backups", "SSL", "DNS"].map((what, i) => (
          <g key={what} className="parcel" style={{ "--d": `${0.3 + i * 0.35}s` } as React.CSSProperties}>
            <circle r={9} fill="#fff6dc" />
            <circle r={22} fill="#edd08a" opacity={0.3} />
          </g>
        ))}
        <g fill="none" stroke="#fff" strokeWidth={3}>
          <circle cx={1322} cy={973} r={20} className="off" opacity={0.35} />
          <circle cx={307} cy={217} r={20} stroke="#edd08a" className="on" />
          <circle cx={307} cy={217} r={34} stroke="#edd08a" opacity={0.4} className="on" />
        </g>
      </svg>
      <p className="absolute left-[82.6%] top-[87%] -translate-x-1/2 text-base font-medium text-white/80 md:text-2xl">Bahrain</p>
      <p className="absolute left-[19.2%] top-[10%] -translate-x-1/2 text-base font-medium text-[#ffe09a] md:text-2xl">Frankfurt</p>
    </WhenSeen>
  );
}
