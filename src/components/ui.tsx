import Link from "next/link";
import Sky from "./Sky";

/** Text, with where its claims come from in the margin. */
export function Row({ children, note, className = "" }: { children: React.ReactNode; note?: React.ReactNode; className?: string }) {
  return (
    <div className={`row ${className}`}>
      <div>{children}</div>
      {note && <p className="note" role="note">{note}</p>}
    </div>
  );
}

/** Pages on this site open through Next, everything else is a plain link. */
export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return href.startsWith("/") ? (
    <Link href={href} className="link">{children}</Link>
  ) : (
    <a href={href} className="link">{children}</a>
  );
}

/** A case study: the result first, then its picture on the horizon, then the story. */
export function CaseStudy({
  title,
  result,
  picture,
  next,
  children,
}: {
  title: string;
  result: React.ReactNode;
  picture: React.ReactNode;
  next: { href: string; title: string };
  children: React.ReactNode;
}) {
  return (
    <article className="study">
      <div className="study-lead">
        <Sky />
        <div className="bounds">
          <h1>{title}</h1>
          <p>{result}</p>
        </div>
      </div>
      <div className="bounds study-figure">{picture}</div>
      <div className="case bounds">{children}</div>
      <p className="bounds next-read">
        <span className="block text-soft">Next</span>
        <Link href={next.href} className="link text-2xl font-medium leading-tight md:text-[1.75rem]">{next.title}</Link>
      </p>
      <SkyNote />
    </article>
  );
}

export function SkyNote() {
  return (
    <footer className="bounds py-12 text-base text-soft">
      <Link href="/#work" className="link text-xl text-ink">Back to my work</Link>
      <p className="mt-10 border-t border-line pt-8 lg:pr-[40%]">
        The moon on this page is tonight’s, drawn from NASA’s maps of its surface. In night mode, the stars are the ones over
        Riyadh right now.
      </p>
    </footer>
  );
}
