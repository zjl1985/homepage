"use client";

import { usePathname } from "next/navigation";
import { Nav } from "./nav";
import { PointerHalo } from "./pointer-halo";

export function SiteChrome() {
  return usePathname() === "/" ? null : (
    <>
      <Nav />
      <PointerHalo />
    </>
  );
}
