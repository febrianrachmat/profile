import Link from "next/link";
import SectionHead from "@/components/ui/SectionHead";
import StackExplorer from "@/components/stack/StackExplorer";
import { stackGroups } from "@/lib/stack";
import { projectTitles } from "@/lib/work";

export default function Arsenal() {
  return (
    <section aria-labelledby="arsenal-title" className="shell pt-section">
      <SectionHead
        id="arsenal-title"
        index="04"
        label="Technical arsenal"
        lines={["Technical", "Arsenal"]}
        aside={
          <p className="leading-relaxed">
            Only what I&apos;ve used in real work. Select any technology to see where and how.{" "}
            <Link href="/stack" className="link-draw text-ink">
              Full stack breakdown →
            </Link>
          </p>
        }
      />
      <div className="mt-16 md:mt-24">
        <StackExplorer groups={stackGroups} titles={projectTitles} />
      </div>
    </section>
  );
}
