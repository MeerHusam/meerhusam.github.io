import type { Metadata } from "next";
import { TextLink } from "@/components/ui";

export const metadata: Metadata = { title: "Nothing at this address" };

export default function NotFound() {
  return (
    <section className="wrap space-y-5 pt-14">
      <h1 className="text-[2.125rem] md:text-[3.5rem]">There’s nothing at this address.</h1>
      <p>
        <TextLink href="/">Go to the home page</TextLink>
      </p>
    </section>
  );
}
