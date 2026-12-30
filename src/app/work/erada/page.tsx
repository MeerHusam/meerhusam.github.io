import type { Metadata } from "next";
import { CaseStudy, Row, TextLink } from "@/components/ui";

export const metadata: Metadata = {
  title: "Moving Erada Health from Bahrain to Frankfurt",
  description:
    "Erada Health's backend was in Amazon's Bahrain region when it went down. I moved servers, SSL, DNS, storage and backups to Frankfurt.",
};

export default function Erada() {
  return (
    <CaseStudy
      title="Moving Erada Health from Bahrain to Frankfurt"
      result={
        <>
          Erada Health’s backend was in Amazon’s Bahrain region when the region went down. I moved the servers, SSL, DNS, storage
          and backups to Frankfurt by myself, then wrote a runbook.
        </>
      }
      picture={
        <figure className="rounded-2xl bg-bg p-6 ring-1 ring-line md:p-10">
          <figcaption className="flex justify-between text-xl font-medium md:text-2xl">
            <span>Bahrain</span>
            <span className="text-accent">Frankfurt</span>
          </figcaption>
          <ul className="mt-6 space-y-5">
            {["Servers", "Storage", "Backups", "SSL", "DNS"].map((what) => (
              <li key={what} className="flex items-center gap-4">
                <span className="size-3 rounded-full ring-2 ring-inset ring-soft" />
                <span className="h-px flex-1 bg-line" />
                {what}
                <span className="h-px flex-1 bg-accent" />
                <span className="size-3 rounded-full bg-accent" />
              </li>
            ))}
          </ul>
        </figure>
      }
      next={{ href: "/work/khutbah", title: "Finding the Qur’an inside a khutbah" }}
    >
      <Row
        note={
          <>
            <b>Launched April 2026.</b> It’s on the App Store and Google Play.{" "}
            <TextLink href="https://erada.health/en">Open erada.health</TextLink>
          </>
        }
      >
        <h2>What I’d built</h2>
        <p>
          Erada Health is a client’s app and I was the only engineer, working freelance. I worked out the scope with them, then
          built the mobile app in English and Arabic, the backend, the admin dashboard, payments and login.
        </p>
      </Row>
      <Row
        note={
          <>
            <b>Sources:</b>{" "}
            <TextLink href="https://www.reuters.com/world/middle-east/amazons-aws-is-unable-restore-access-bahrain-one-uae-cloud-data-zone-after-war-2026-09-15">
              Reuters, 15 September 2026
            </TextLink>
            , and Amazon’s own <TextLink href="https://health.aws.amazon.com/health/status">status page</TextLink>.
          </>
        }
      >
        <h2>What happened in Bahrain</h2>
        <p>
          A cloud region is a few groups of data centres in one place. In Bahrain one of them was damaged in March 2026, and
          Amazon advised customers to move out. In April a second one went down and the whole region became unavailable.
        </p>
        <p>In September, Amazon said it can’t restore what was stored only there.</p>
      </Row>
      <Row>
        <h2>Moving it</h2>
        <p>
          The servers run the backend, and storage holds the app’s files. The backups had to be somewhere other than Bahrain
          too. SSL certificates keep the connection private, and the DNS records tell phones where to find erada.health.
        </p>
        <p>Afterwards I wrote the steps down in a runbook, so the next move doesn’t depend on what I remember.</p>
        <h2>What isn’t here</h2>
        <p>It’s a client’s health app, so there are no screenshots and nothing about patients on this page.</p>
      </Row>
    </CaseStudy>
  );
}
