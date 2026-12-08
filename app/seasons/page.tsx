import type { Metadata } from "next";
import { Approach } from "@/components/approach";
import { HumanSide } from "@/components/human-side";
import { ProgrammeWork } from "@/components/programme-work";
import { SeasonsFooter } from "@/components/seasons-footer";
import { SeasonsHero } from "@/components/seasons-hero";
import { site } from "@/content/site";
import "./seasons.css";

export const metadata: Metadata = {
  title: "四季",
  description: `${site.name} 的四季首页：春夏秋冬四套自然色卡与实时 WebGL 着色器。`,
  alternates: { canonical: "/seasons" },
};

export default function SeasonsHome() {
  return (
    <main id="top" className="seasons-home">
      <SeasonsHero />
      <ProgrammeWork />
      <Approach />
      <HumanSide />
      <SeasonsFooter />
    </main>
  );
}
