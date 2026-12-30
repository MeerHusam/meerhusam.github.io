import type { Metadata } from "next";
import localFont from "next/font/local";
import Recite from "@/components/Recite";

/* Amiri Quran with every letter and mark in the Qur'an, so it can show any ayah */
const quran = localFont({ src: "../../fonts/amiri-quran-full.woff2", variable: "--font-amiri-quran-full" });

export const metadata: Metadata = {
  title: "Recite any ayah",
  description: "Every star is an ayah. They go out as you recite, until yours is left.",
};

export default function Page() {
  return (
    <div className={quran.variable}>
      <Recite />
    </div>
  );
}
