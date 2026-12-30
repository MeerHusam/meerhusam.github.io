/* Names, links and lists. The longer text lives in the pages themselves:
   src/app/page.tsx and src/app/work. Every fact is in research_notes/claims.md. */

export const site = {
  name: "Meer Husamuddin",
  title: "Meer Husamuddin, software engineer in Riyadh",
  description:
    "I built Khutbah.dev, so people who don't know Arabic can follow the Friday khutbah. Backend and applied AI, in Riyadh.",
  url: "https://meerhusam.github.io",
  email: "meerhusamm@gmail.com",
  cv: "/meer-husamuddin-cv.pdf",
  github: "https://github.com/MeerHusam",
  linkedin: "https://www.linkedin.com/in/meerhusam",
};

export type Job = { place: string; when: string; what: string; href?: string; hidden?: true };

export const jobs: Job[] = [
  {
    place: "Ajras",
    when: "Now",
    what: "Full stack engineer at a Saudi fintech. Mostly backend.",
  },
  {
    place: "Khutab",
    when: "2027",
    what: "Khutbah.dev as an Android app.",
    hidden: true, // until Meer says it's out (planned for 8 January 2027)
  },
  {
    place: "Ilmm",
    when: "2025",
    what: "Islamic AI search with more than 1,000 users. I led backend work on a team of six.",
    href: "https://ilmm.ai",
  },
  {
    place: "Deloitte Middle East",
    when: "2025",
    what: "Co-op trainee in cyber.",
  },
  {
    place: "PSU Robotics and IoT Lab",
    when: "Summers 2023 and 2024",
    what: "AI research and backend intern. I built RICGPT, a chatbot that answers from the university’s research data, and the evaluation scripts and dashboard for PSUGPT.",
  },
];
