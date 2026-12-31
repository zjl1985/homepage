import { useId } from "react";

// Centre lines on the sewing grid. Each point carries a 2 × 2 group of crosses.
const letters: Record<string, number[][]> = {
  S: [[8, 0, 2, 0, 0, 2, 0, 4, 2, 6, 6, 6, 8, 8, 8, 10, 6, 12, 0, 12]],
  R: [
    [0, 12, 0, 0, 6, 0, 8, 2, 8, 4, 6, 6, 0, 6],
    [3, 6, 8, 11, 8, 12],
  ],
  W: [
    [0, 0, 0, 10, 2, 12, 5, 9, 5, 5],
    [5, 9, 8, 12, 10, 10, 10, 0],
  ],
  A: [
    [0, 12, 0, 3, 3, 0, 5, 0, 8, 3, 8, 12],
    [0, 7, 8, 7],
  ],
  a: [[1, 4, 5, 4, 7, 6, 7, 12, 2, 12, 0, 10, 2, 8, 7, 8]],
  b: [[0, 0, 0, 12, 5, 12, 7, 10, 7, 6, 5, 4, 2, 4, 0, 6]],
  e: [[7, 12, 2, 12, 0, 10, 0, 6, 2, 4, 5, 4, 7, 6, 7, 8, 0, 8]],
  g: [
    [7, 4, 2, 4, 0, 6, 0, 10, 2, 12, 5, 12, 7, 10],
    [7, 4, 7, 14, 5, 16, 1, 16],
  ],
  k: [
    [0, 0, 0, 12],
    [7, 4, 3, 8, 0, 8],
    [3, 8, 7, 12],
  ],
  l: [[0, 0, 0, 12]],
  m: [
    [0, 12, 0, 4],
    [0, 6, 2, 4, 3, 4, 5, 6, 5, 12],
    [5, 6, 7, 4, 8, 4, 10, 6, 10, 12],
  ],
  o: [[0, 6, 2, 4, 5, 4, 7, 6, 7, 10, 5, 12, 2, 12, 0, 10, 0, 6]],
  r: [
    [0, 4, 0, 12],
    [0, 7, 3, 4, 6, 4],
  ],
  s: [[6, 4, 1, 4, 0, 5, 0, 7, 1, 8, 5, 8, 6, 9, 6, 11, 5, 12, 0, 12]],
  t: [
    [2, 1, 2, 10, 4, 12, 6, 12],
    [0, 4, 6, 4],
  ],
  u: [[0, 4, 0, 10, 2, 12, 7, 12, 7, 4]],
  v: [[0, 4, 0, 8, 4, 12, 8, 8, 8, 4]],
  z: [[0, 4, 7, 4, 7, 5, 0, 12, 7, 12]],
  ".": [[0, 12]],
};

function lettering(text: string) {
  const cells = new Set<number>();
  let width = 0;
  let height = 14;
  for (const char of text) {
    if (char === " ") {
      width += 5;
      continue;
    }
    let right = 0;
    for (const line of letters[char]) {
      for (let i = 0; i < line.length; i += 2) {
        const x = line[i],
          y = line[i + 1];
        const dx = (line[i + 2] ?? x) - x,
          dy = (line[i + 3] ?? y) - y;
        right = Math.max(right, x + 2);
        height = Math.max(height, y + 2);
        const steps = Math.max(Math.abs(dx), Math.abs(dy));
        for (let j = 0; j <= steps; j++) {
          const start =
            (y + j * Math.sign(dy)) * 1000 + width + x + j * Math.sign(dx);
          for (const offset of [0, 1, 1000, 1001]) cells.add(start + offset);
        }
      }
    }
    width += right + 2;
  }
  const top = text === "zero" || text === "z" ? 4 : 0;
  const rows = Array.from({ length: height - top }, (_, y) =>
    Array.from({ length: width - 2 }, (_, x) =>
      cells.has((y + top) * 1000 + x) ? "#" : " ",
    ).join(""),
  );
  return rows;
}
const motifs = {
  compass: [
    "     #####",
    "   ##.....##",
    "  #.........#",
    " #.......++..#",
    " #......+++..#",
    "#......+++....#",
    "#.....+++.....#",
    "#....++#++....#",
    "#.....###.....#",
    "#....###......#",
    " #..###......#",
    " #..##.......#",
    "  #.........#",
    "   ##.....##",
    "     #####",
  ],
  key: [
    "  #####",
    " #+++++#",
    "#++..+++#",
    "#++..+++#",
    "#+++++++#",
    " #+++++++#",
    "  ####++++#",
    "      ##+++#",
    "        #+++#",
    "         #+++#",
    "         #++++#",
    "          ##+++#",
    "           #++#",
    "            ##",
  ],
  sweep: [
    "             ##",
    "            ##",
    "    +      ##",
    "   +++    ##",
    "    +    ##",
    "      ####",
    "    ##+++##",
    "   #++##++#",
    "  #++++###",
    " #++#+++#   +",
    "#++#+++#   +++",
    " ##++##     +",
    "   ##",
  ],
  baton: [
    "          ###",
    "     #   #+++#",
    "     #  #+++#",
    "  #    #+++#",
    "   #  #+++#",
    "     #...#",
    "    #...#",
    "   #...#    ##",
    "  #+++#",
    " #+++#  #",
    "#+++#    #",
    " ###",
  ],
  bell: [
    "      ###",
    "      #+#",
    "    #######",
    "   #+++++++#",
    "  #++.++++++#",
    "  #+.+++++++#",
    "  #+.+++++++#",
    "  #+++++++++#",
    " #+++++++++++#",
    "#+++++++++++++#",
    "###############",
    "     #+++#",
    "      ###",
  ],
  prism: [
    "       #",
    "      #+#",
    "      #+#",
    "     #+..#",
    "    #++...#",
    "    #++...#",
    "   #+++....#",
    "  #++++.....#",
    "  #++++.....#",
    " #+++++......#",
    "###############",
  ],

  terminal: [
    "###############",
    "#.............#",
    "###############",
    "#             #",
    "#  #          #",
    "#   #         #",
    "#    #        #",
    "#   #         #",
    "#  #   +++++  #",
    "#             #",
    "###############",
  ],
  bot: [
    "      +++",
    "       #",
    "   #########",
    "  #.........#",
    "  #.........#",
    "###..##.##..###",
    "###..##.##..###",
    "###.........###",
    "  #...+++...#",
    "   #########",
    "    ##   ##",
  ],
  cat: [
    " #         #",
    " ##       ##",
    " #+#     #+#",
    " #++#####++#",
    " #+++++++++#",
    "#+++++.+++++#",
    "#+##+...+##+#",
    "#++++.#.++++#",
    "#++.......++#",
    " #.........#",
    "  #########",
  ],
};

// Separate the under- and over-threads so that each stitch catches the light.
export function Stitch({
  text,
  icon,
}: {
  text?: string;
  icon?: keyof typeof motifs;
}) {
  const id = useId();
  const rows = icon ? motifs[icon] : lettering(text!);
  const width = Math.max(...rows.map((row) => row.length));
  const palette: Record<string, string> = {
    "#": "currentColor",
    ".": "#fff8e3",
    "+":
      icon && ["cat", "sweep", "bell", "key"].includes(icon)
        ? "#ce8529"
        : "#be2939",
  };
  const paths: Record<string, string> = {};
  rows.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (c !== " ") paths[c] = (paths[c] ?? "") + `M${x} ${y}m.08 .08l.84 .84`;
    }),
  );
  return (
    <svg
      aria-hidden="true"
      viewBox={`-.22 -.22 ${width + 0.44} ${rows.length + 0.44}`}
      fill="none"
      strokeLinecap="round"
    >
      {Object.entries(paths).map(([key, d], i) => {
        const name = id + "thread" + i;
        return (
          <g key={key} stroke={palette[key]}>
            <defs>
              <path id={name} d={d} />
              <g id={name + "pair"}>
                <use href={"#" + name} />
                <path
                  d={d.replaceAll("m.08 .08l.84 .84", "m.08 .92l.84 -.84")}
                />
              </g>
            </defs>
            <use
              href={"#" + name + "pair"}
              stroke="#240e05"
              opacity=".32"
              transform="translate(.035 .09)"
              strokeWidth=".39"
            />
            <use href={"#" + name + "pair"} strokeWidth=".39" />
            <use
              href={"#" + name}
              stroke="#390b05"
              opacity=".26"
              strokeWidth=".12"
              transform="translate(-.08 .08)"
            />
            <use href={"#" + name} strokeWidth=".35" />
            <use
              href={"#" + name}
              stroke="#fff4df"
              opacity=".32"
              strokeWidth=".06"
              transform="translate(.04 -.06)"
            />
          </g>
        );
      })}
    </svg>
  );
}
