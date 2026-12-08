"use client";

import { useEffect, useRef } from "react";
import { SEASONS, type SeasonId } from "@/lib/seasons";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useSeason } from "./season-provider";

const VERTEX_SHADER = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

varying vec2 v_uv;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_pointer;
uniform float u_strength;
uniform float u_from;
uniform float u_to;
uniform float u_mix;
uniform sampler2D u_glyphs;

// Precision-safe hash (Dave Hoskins)
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i + vec2(0.0, 0.0)), hash12(i + vec2(1.0, 0.0)), u.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = rot * p * 2.04 + vec2(17.1, 31.7);
    a *= 0.5;
  }
  return v;
}

float sampleGlyph(float level, vec2 cellUv) {
  float idx = floor(clamp(level, 0.0, 0.999) * 10.0);
  vec2 uv = vec2((idx + clamp(cellUv.x, 0.04, 0.96)) / 10.0, clamp(cellUv.y, 0.04, 0.96));
  return texture2D(u_glyphs, uv).r;
}

// Aspect-aware clearing: keeps lower horizon & typography crystal-clear on both desktop & mobile
float heroClearing(vec2 uv) {
  float portrait = step(u_res.x, u_res.y);
  // Desktop: clear lower horizon (y < 0.25), lower-left wordmark corner, and top nav band (y > 0.91)
  float deskBottom = smoothstep(0.24, 0.37, uv.y);
  float deskLeft = smoothstep(0.18, 0.56, uv.x * 1.0 + uv.y * 0.42);
  float deskTop = 1.0 - smoothstep(0.82, 0.93, uv.y);
  float deskMask = deskBottom * deskLeft * deskTop;

  // Mobile: lift sculptural artwork into upper sky (y in 0.48..0.90), keep header & bottom half pure
  float mobBottom = smoothstep(0.46, 0.59, uv.y);
  float mobTop = 1.0 - smoothstep(0.84, 0.93, uv.y);
  float mobMask = mobBottom * mobTop;

  return mix(deskMask, mobMask, portrait);
}

vec2 focalCenter() {
  float portrait = step(u_res.x, u_res.y);
  return mix(vec2(0.71, 0.61), vec2(0.55, 0.72), portrait);
}

// ------------------------------------------------------------
// 0: SPRING — NT 07 Sakura · Circular Halftone Blossom Screen
// ------------------------------------------------------------
vec3 renderSpring(vec2 px, vec2 uv, vec2 asp, float t, vec2 ptr, float pStr) {
  vec3 bg = vec3(0.965, 0.922, 0.867);      // #F6EBDD Rice Paper
  vec3 bough = vec3(0.231, 0.165, 0.200);   // #3B2A33 Bough
  vec3 sakura = vec3(0.941, 0.392, 0.561);  // #F0648F Sakura

  float cell = clamp(min(u_res.x, u_res.y) * 0.0082, 5.0, 8.5);
  vec2 gid = floor(px / cell);
  vec2 local = fract(px / cell) - 0.5;
  vec2 guv = (gid + 0.5) * cell / u_res;
  vec2 gp = (guv - focalCenter()) * asp;

  // Pointer breeze displacement
  vec2 dp = (guv - ptr) * asp;
  float pd = length(dp);
  vec2 breeze = dp / (pd + 0.18) * exp(-pd * pd * 16.0) * pStr * 0.06;
  gp -= breeze;

  // Diagonal sweeping blossom branch spine
  float diag = gp.x * 0.64 + gp.y * 0.77;
  float perp = -gp.x * 0.77 + gp.y * 0.64;
  float curve = sin(diag * 4.4 + t * 0.18) * 0.08 + (fbm(gp * 3.2 + t * 0.04) - 0.5) * 0.13;
  float branchDist = abs(perp - curve);

  // Blossom clusters along and around the bough
  float clusterNoise = fbm(gp * 4.8 - vec2(t * 0.07, -t * 0.04));
  float blossomField = exp(-branchDist * branchDist * 14.0) * (0.48 + 0.88 * clusterNoise);

  // Secondary spray & drifting petals
  float petalField = smoothstep(0.56, 0.86, fbm(gp * 6.8 + vec2(-t * 0.12, t * 0.09)))
                   * exp(-length(gp - vec2(-0.06, -0.04)) * 1.35);
  float twig = exp(-abs(perp - curve * 0.92) * 36.0)
             * smoothstep(-0.55, 0.52, diag)
             * (1.0 - smoothstep(0.45, 0.72, diag));

  float mask = heroClearing(guv);
  float density = clamp((blossomField * 0.98 + petalField * 0.70 + twig * 0.58) * mask, 0.0, 1.0);
  density = clamp(density + exp(-pd * pd * 24.0) * pStr * 0.16 * mask, 0.0, 1.0);

  // Halftone circle test
  float r = sqrt(density) * 0.48;
  float dotMask = 1.0 - smoothstep(r - 0.07, r + 0.04, length(local));

  // Separate dark woody bough dots from pink sakura petal dots
  float pinkMix = smoothstep(0.28, 0.68, clusterNoise * 0.85 + petalField * 0.6 - twig * 0.55);
  vec3 dotCol = mix(bough, sakura, pinkMix);

  return mix(bg, dotCol, dotMask * step(0.05, density));
}

// ------------------------------------------------------------
// 1: SUMMER — NT 03 Moss Ink · ASCII Fern Canopy Matrix
// ------------------------------------------------------------
vec3 renderSummer(vec2 px, vec2 uv, vec2 asp, float t, vec2 ptr, float pStr) {
  vec3 bg = vec3(0.024, 0.082, 0.043);      // #06150B Moss Ink
  vec3 fern = vec3(0.208, 0.769, 0.416);    // #35C46A Fern
  vec3 lichen = vec3(0.851, 0.969, 0.651);  // #D9F7A6 Lichen

  float cellW = clamp(min(u_res.x, u_res.y) * 0.013, 8.0, 12.5);
  float cellH = cellW * 1.35;
  vec2 cellSize = vec2(cellW, cellH);
  vec2 gid = floor(px / cellSize);
  vec2 local = fract(px / cellSize);
  vec2 guv = (gid + 0.5) * cellSize / u_res;

  // Layered curving fern fronds entering from right / upper-right
  vec2 origin = mix(vec2(0.92, 0.60), vec2(0.88, 0.72), step(u_res.x, u_res.y));
  vec2 p = (guv - origin) * asp;
  float sway = sin(t * 0.45 + p.y * 2.5) * 0.032;
  p.x += sway;

  float frond = 0.0;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float ang = -0.52 + fi * 0.34;
    float ca = cos(ang), sa = sin(ang);
    vec2 q = mat2(ca, -sa, sa, ca) * (p + vec2(0.04 * fi, -0.14 + fi * 0.11));
    float spine = q.y - 0.16 * sin(q.x * 2.8 + fi + t * 0.2);
    float rib = exp(-abs(spine) * 7.5);
    float leaflets = pow(0.5 + 0.5 * cos(q.x * 30.0 - abs(spine) * 18.0), 1.5);
    float env = smoothstep(0.10, -0.12, q.x) * smoothstep(-1.10, -0.14, q.x);
    float shape = exp(-abs(spine) * 4.2) * (0.48 + 0.52 * leaflets) * env;
    frond = max(frond, max(shape, rib * env * 0.78));
  }

  float canopyNoise = fbm(guv * 5.2 + vec2(-t * 0.06, t * 0.04));
  float light = frond * (0.58 + 0.65 * canopyNoise);

  // Dappled sunbeam following cursor
  float pd = length((guv - ptr) * asp);
  float beam = exp(-pd * pd * 14.0) * pStr * 0.42;

  float mask = heroClearing(guv);
  float lum = clamp((light + beam * (0.35 + frond * 0.8)) * mask, 0.0, 1.0);

  float g = sampleGlyph(lum, local);
  vec3 ink = mix(fern * 0.78, fern, smoothstep(0.15, 0.55, lum));
  ink = mix(ink, lichen, smoothstep(0.62, 0.94, lum));

  return mix(bg, ink, g * smoothstep(0.06, 0.18, lum));
}

// ------------------------------------------------------------
// 2: AUTUMN — NT 04 Dune · Stipple Sand-Grain Topography
// ------------------------------------------------------------
vec3 renderAutumn(vec2 px, vec2 uv, vec2 asp, float t, vec2 ptr, float pStr) {
  vec3 bg = vec3(0.961, 0.910, 0.816);         // #F5E8D0 Dune Paper
  vec3 indigo = vec3(0.173, 0.141, 0.337);     // #2C2456 Dusk Indigo
  vec3 terracotta = vec3(0.824, 0.333, 0.169); // #D2552B Terracotta

  vec2 p = (uv - focalCenter()) * asp;

  // Pointer wind drift
  float pd = length((uv - ptr) * asp);
  float wind = exp(-pd * pd * 15.0) * pStr;

  // Sweeping S-curve dune crest
  float crestX = 0.13 * sin(p.y * 4.8 + 0.7 + t * 0.12) + 0.18 * p.y + wind * 0.04;
  float dx = p.x - crestX;

  float ridge = exp(-abs(dx) * 9.0) * smoothstep(-0.42, 0.32, p.y) * (1.0 - smoothstep(0.24, 0.48, p.y));
  float slopeMask = smoothstep(-0.36, 0.02, dx) * exp(-max(dx, 0.0) * 2.1)
                  * smoothstep(-0.44, 0.28, p.y) * (1.0 - smoothstep(0.26, 0.48, p.y));

  // Fine wind-blown sand ripples
  float ripple = 0.5 + 0.5 * sin((p.x * 16.0 - p.y * 24.0) + fbm(p * 5.0 + t * 0.05) * 4.5 - t * 0.35 + wind * 3.0);
  float slope = slopeMask * (0.36 + 0.64 * pow(ripple, 1.35));

  // Secondary distant dune wave
  float crest2 = -0.18 + 0.10 * cos(p.y * 3.8 - 0.4 - t * 0.09) - 0.16 * p.y;
  float d2 = p.x - crest2;
  float dune2 = exp(-abs(d2) * 7.5) * 0.55 * smoothstep(-0.36, 0.12, p.y) * (1.0 - smoothstep(0.14, 0.42, p.y));

  float mask = heroClearing(uv);
  float density = clamp((ridge * 1.18 + slope * 0.88 + dune2) * mask, 0.0, 1.0);

  // Fine stipple grain
  vec2 grainCell = floor(px * 0.55);
  float n = hash12(grainCell + vec2(0.0, floor(t * 2.0) * 0.0001));
  float stipple = step(n, pow(density, 0.86));

  float warmRatio = smoothstep(-0.08, 0.12, -dx) * 0.72 + ridge * 0.85;
  float colorPick = step(hash12(grainCell + 41.7), clamp(warmRatio, 0.12, 0.92));
  vec3 dotCol = mix(indigo, terracotta, colorPick);

  return mix(bg, dotCol, stipple * smoothstep(0.04, 0.14, density));
}

// ------------------------------------------------------------
// 3: WINTER — NT 01 Glacier Night · Horizontal Scanline Peak
// ------------------------------------------------------------
vec3 renderWinter(vec2 px, vec2 uv, vec2 asp, float t, vec2 ptr, float pStr) {
  vec3 bg = vec3(0.039, 0.102, 0.247);        // #0A1A3F Glacier Night
  vec3 ice = vec3(0.435, 0.659, 1.000);       // #6FA8FF Ice Blue
  vec3 alpenglow = vec3(1.000, 0.702, 0.541); // #FFB38A Alpenglow

  float rowH = clamp(u_res.y * 0.0056, 3.8, 6.0);
  float rowIdx = floor(px.y / rowH);
  float rowLocal = fract(px.y / rowH) - 0.5;
  float rowY = (rowIdx + 0.5) * rowH / u_res.y;
  vec2 suv = vec2(uv.x, rowY);

  // Sculptural asymmetric alpine ridgeline (wind-swept massif, not symmetric triangles)
  vec2 fc = focalCenter();
  float xRel = (suv.x - fc.x) * asp.x;
  float warp = (fbm(vec2(suv.x * 4.5, suv.y * 3.2)) - 0.5) * 0.18;
  float skewLeft = max(0.0, -(xRel + warp * 0.6)) * 0.82;
  float skewRight = max(0.0, (xRel + warp * 0.6)) * 1.38;
  float mainPeak = (fc.y + 0.27) - (skewLeft + skewRight);

  float shoulder = (fc.y + 0.14) - abs(xRel - 0.24 - warp * 0.4) * 1.15;
  float ridgeNoise = (fbm(vec2(suv.x * 9.0, 1.7)) - 0.5) * 0.09 + sin(suv.x * 18.0 + t * 0.18) * 0.012;
  float mountainH = max(mainPeak, shoulder) + ridgeNoise;

  float inside = smoothstep(mountainH + 0.02, mountainH - 0.03, suv.y);

  // Diagonal snow couloirs & wind-carved rock facets (catching warm first-light alpenglow)
  vec2 fp = vec2(xRel * 3.6 + suv.y * 1.8, suv.y * 5.2 - xRel * 1.2);
  float f1 = fbm(fp + vec2(0.0, t * 0.03));
  float f2 = fbm(fp * 2.2 + vec2(3.4, -t * 0.04));
  float couloir = smoothstep(0.32, 0.72, f1 * 0.72 + f2 * 0.42);
  float sunlitFace = smoothstep(-0.28, 0.18, -xRel + (f1 - 0.48) * 0.46);

  // Pointer subtly tilts first-light glow
  float pd = length((suv - ptr) * asp);
  float ptrGlow = exp(-pd * pd * 14.0) * pStr * 0.35;

  float mask = heroClearing(suv);
  float intensity = inside * (0.20 + 0.80 * couloir) * mask;
  intensity = clamp(intensity + ptrGlow * inside * 0.45, 0.0, 1.0);

  // Horizontal scanline modulation with craggy wind-streak breaks
  float halfThick = mix(0.04, 0.40, pow(intensity, 0.84));
  float streak = smoothstep(0.14, 0.42, fbm(vec2(suv.x * 13.0 - t * 0.14, rowIdx * 0.38)));
  float scan = (1.0 - smoothstep(halfThick - 0.09, halfThick + 0.05, abs(rowLocal))) * (0.34 + 0.66 * streak);

  float warmMask = smoothstep(0.42, 0.74, sunlitFace * (0.58 + 0.62 * f2) + ptrGlow * 0.65);
  vec3 lineCol = mix(ice * 0.58, ice, smoothstep(0.14, 0.52, intensity));
  lineCol = mix(lineCol, alpenglow, warmMask);

  return mix(bg, lineCol, scan * smoothstep(0.05, 0.15, intensity));
}

vec3 evalSeason(float id, vec2 px, vec2 uv, vec2 asp, float t, vec2 ptr, float pStr) {
  if (id < 0.5) return renderSpring(px, uv, asp, t, ptr, pStr);
  if (id < 1.5) return renderSummer(px, uv, asp, t, ptr, pStr);
  if (id < 2.5) return renderAutumn(px, uv, asp, t, ptr, pStr);
  return renderWinter(px, uv, asp, t, ptr, pStr);
}

void main() {
  vec2 px = v_uv * u_res;
  vec2 asp = vec2(u_res.x / max(u_res.y, 1.0), 1.0);

  vec3 col;
  if (u_mix >= 0.999 || abs(u_from - u_to) < 0.01) {
    col = evalSeason(u_to, px, v_uv, asp, u_time, u_pointer, u_strength);
  } else {
    vec3 a = evalSeason(u_from, px, v_uv, asp, u_time, u_pointer, u_strength);
    vec3 b = evalSeason(u_to, px, v_uv, asp, u_time, u_pointer, u_strength);
    col = mix(a, b, smoothstep(0.0, 1.0, u_mix));
  }

  gl_FragColor = vec4(col, 1.0);
}
`;

function createGlyphAtlas(): HTMLCanvasElement {
  const glyphs = [" ", ".", ":", "-", "=", "+", "*", "#", "%", "@"];
  const cell = 32;
  const canvas = document.createElement("canvas");
  canvas.width = cell * glyphs.length;
  canvas.height = cell;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#ffffff";
  ctx.font = `600 24px ui-monospace, "SF Mono", Menlo, monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  glyphs.forEach((char, i) => {
    ctx.fillText(char, i * cell + cell / 2, cell / 2 + 1);
  });
  return canvas;
}

export function HeroSeasonCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();
  const { season } = useSeason();

  const wakeupRef = useRef<(() => void) | null>(null);

  const stateRef = useRef<{
    from: number;
    to: number;
    mix: number;
    seasonId: SeasonId;
  }>({
    from: SEASONS[season].index,
    to: SEASONS[season].index,
    mix: 1,
    seasonId: season,
  });

  // Trigger smooth shader transition when season changes
  useEffect(() => {
    const nextIdx = SEASONS[season].index;
    const st = stateRef.current;
    if (st.to !== nextIdx) {
      st.from = st.to;
      st.to = nextIdx;
      st.mix = reduce ? 1 : 0;
      st.seasonId = season;
      wakeupRef.current?.();
    }
  }, [season, reduce]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let gl: WebGLRenderingContext | null = null;
    try {
      gl = canvas.getContext("webgl", {
        alpha: false,
        antialias: false,
        powerPreference: "low-power",
      });
    } catch {
      return;
    }
    if (!gl) return;

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const pos = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

    // Upload ASCII glyph ramp atlas
    const atlasCanvas = createGlyphAtlas();
    const glyphTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, glyphTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasCanvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const uRes = gl.getUniformLocation(program, "u_res");
    const uTime = gl.getUniformLocation(program, "u_time");
    const uPointer = gl.getUniformLocation(program, "u_pointer");
    const uStrength = gl.getUniformLocation(program, "u_strength");
    const uFrom = gl.getUniformLocation(program, "u_from");
    const uTo = gl.getUniformLocation(program, "u_to");
    const uMix = gl.getUniformLocation(program, "u_mix");

    let frame = 0;
    let visible = true;
    let elapsed = 2400; // Start in an expressive phase for static / first frame
    let last = 0;
    let lastDraw = 0;
    let px = 0.72;
    let py = 0.56;
    let strength = 0;

    const draw = () => {
      if (!gl || gl.isContextLost()) return;
      const st = stateRef.current;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, elapsed / 1000);
      gl.uniform2f(uPointer, px, py);
      gl.uniform1f(uStrength, strength);
      gl.uniform1f(uFrom, st.from);
      gl.uniform1f(uTo, st.to);
      gl.uniform1f(uMix, st.mix);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const resize = () => {
      const box = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(box.width * dpr));
      canvas.height = Math.max(1, Math.round(box.height * dpr));
      gl!.viewport(0, 0, canvas.width, canvas.height);
      draw();
    };

    const tick = (now: number) => {
      if (!visible || document.hidden || gl!.isContextLost()) {
        frame = 0;
        last = 0;
        return;
      }
      const dt = last ? Math.min(now - last, 50) : 16;
      last = now;

      const st = stateRef.current;
      if (!reduce) {
        elapsed += dt;
      }
      if (st.mix < 1) {
        st.mix = Math.min(1, st.mix + dt / 480);
      }

      if (now - lastDraw >= 30) {
        strength *= 0.96;
        draw();
        lastDraw = now;
      }

      if (!reduce || st.mix < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        frame = 0;
        last = 0;
      }
    };

    const start = () => {
      if (visible && !document.hidden && !frame) {
        frame = requestAnimationFrame(tick);
      }
    };

    wakeupRef.current = () => {
      draw();
      start();
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else {
        cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
      }
    });
    observer.observe(canvas);

    const onMove = (event: PointerEvent) => {
      if (reduce || event.pointerType !== "mouse") return;
      const box = canvas.getBoundingClientRect();
      if (box.width <= 0 || box.height <= 0) return;
      px = (event.clientX - box.left) / box.width;
      py = 1 - (event.clientY - box.top) / box.height;
      strength = 1;
      start();
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
      } else {
        start();
      }
    };

    const onSeasonAttr = new MutationObserver(() => {
      draw();
      start();
    });
    onSeasonAttr.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-season"],
    });

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    resize();
    start();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      onSeasonAttr.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVisibility);
      gl!.deleteTexture(glyphTex);
      gl!.deleteBuffer(buffer);
      gl!.deleteProgram(program);
      gl!.deleteShader(vs);
      gl!.deleteShader(fs);
    };
  }, [reduce]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
