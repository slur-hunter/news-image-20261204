// THE WORLD IN ONE DAY — Friday 4 December 2026.
// A newspaper front page drawn entirely in code (Node 22, standard library
// only). Writes one 1024x1024 PNG to /output/entry.png (or $MAKEFUN_OUTPUT_DIR).
// Every story, number and date below was verified against a live news source
// on 4 December 2026. No network is used at run time: all news is baked in.

import * as fs from "node:fs";
import * as path from "node:path";
import * as zlib from "node:zlib";

// ---------------------------------------------------------------------------
// 5x7 bitmap font. Each glyph is 7 rows of 5 bits, "1" = ink.
// ---------------------------------------------------------------------------
const FONT: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  a: ["00000", "00000", "01110", "00001", "01111", "10001", "01111"],
  b: ["10000", "10000", "10110", "11001", "10001", "10001", "11110"],
  c: ["00000", "00000", "01110", "10000", "10000", "10001", "01110"],
  d: ["00001", "00001", "01101", "10011", "10001", "10001", "01111"],
  e: ["00000", "00000", "01110", "10001", "11111", "10000", "01110"],
  f: ["00110", "01001", "01000", "11110", "01000", "01000", "01000"],
  g: ["00000", "01111", "10001", "10001", "01111", "00001", "01110"],
  h: ["10000", "10000", "10110", "11001", "10001", "10001", "10001"],
  i: ["00100", "00000", "01100", "00100", "00100", "00100", "01110"],
  j: ["00010", "00000", "00110", "00010", "00010", "10010", "01100"],
  k: ["10000", "10000", "10010", "10100", "11000", "10100", "10010"],
  l: ["01100", "00100", "00100", "00100", "00100", "00100", "01110"],
  m: ["00000", "00000", "11010", "10101", "10101", "10101", "10101"],
  n: ["00000", "00000", "10110", "11001", "10001", "10001", "10001"],
  o: ["00000", "00000", "01110", "10001", "10001", "10001", "01110"],
  p: ["00000", "11110", "10001", "10001", "11110", "10000", "10000"],
  q: ["00000", "00000", "01101", "10011", "10001", "01111", "00001"],
  r: ["00000", "00000", "10110", "11001", "10000", "10000", "10000"],
  s: ["00000", "00000", "01111", "10000", "01110", "00001", "11110"],
  t: ["01000", "01000", "11110", "01000", "01000", "01001", "00110"],
  u: ["00000", "00000", "10001", "10001", "10001", "10011", "01101"],
  v: ["00000", "00000", "10001", "10001", "10001", "01010", "00100"],
  w: ["00000", "00000", "10001", "10101", "10101", "10101", "01010"],
  x: ["00000", "00000", "10001", "01010", "00100", "01010", "10001"],
  y: ["00000", "00000", "10001", "10001", "01111", "00001", "01110"],
  z: ["00000", "00000", "11111", "00010", "00100", "01000", "11111"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11111", "00010", "00100", "00010", "00001", "10001", "01110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  '"': ["01010", "01010", "01010", "00000", "00000", "00000", "00000"],
  "#": ["01010", "01010", "11111", "01010", "11111", "01010", "01010"],
  $: ["00100", "01111", "10100", "01110", "00101", "11110", "00100"],
  "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
  "&": ["01100", "10010", "10100", "01000", "10101", "10010", "01101"],
  "'": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  "(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
  ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
  "*": ["00000", "10101", "01110", "10101", "00000", "00000", "00000"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  ",": ["00000", "00000", "00000", "00000", "01100", "00100", "01000"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  ":": ["00000", "01100", "01100", "00000", "01100", "01100", "00000"],
  ";": ["00000", "01100", "01100", "00000", "01100", "00100", "01000"],
  "=": ["00000", "00000", "11111", "00000", "11111", "00000", "00000"],
  "?": ["01110", "10001", "00001", "00110", "00100", "00000", "00100"],
  "[": ["01110", "01000", "01000", "01000", "01000", "01000", "01110"],
  "]": ["01110", "00010", "00010", "00010", "00010", "00010", "01110"],
};

const CHAR_W = 6; // 5 glyph columns + 1 spacing column

function textWidth(s: string, scale: number): number {
  return s.length * CHAR_W * scale - scale;
}

// ---------------------------------------------------------------------------
// Raster canvas (RGB, 8 bit per channel) with simple vector drawing.
// ---------------------------------------------------------------------------
const W = 1024;
const H = 1024;

type RGB = [number, number, number];
const PAPER: RGB = [246, 241, 229];
const INK: RGB = [26, 26, 26];
const RED: RGB = [163, 22, 33];
const BLUE: RGB = [29, 78, 137];
const GREY: RGB = [110, 105, 92];
const LIGHT: RGB = [232, 224, 205];
const TAN: RGB = [217, 201, 163];

class Canvas {
  buf: Buffer;
  constructor() {
    this.buf = Buffer.alloc(W * H * 3);
    for (let i = 0; i < W * H; i++) {
      this.buf[i * 3] = PAPER[0];
      this.buf[i * 3 + 1] = PAPER[1];
      this.buf[i * 3 + 2] = PAPER[2];
    }
  }
  px(x: number, y: number, c: RGB): void {
    x = Math.floor(x); y = Math.floor(y);
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = (y * W + x) * 3;
    this.buf[i] = c[0];
    this.buf[i + 1] = c[1];
    this.buf[i + 2] = c[2];
  }
  rect(x: number, y: number, w: number, h: number, c: RGB): void {
    for (let yy = y; yy < y + h; yy++)
      for (let xx = x; xx < x + w; xx++) this.px(xx, yy, c);
  }
  hline(x: number, y: number, w: number, c: RGB, t = 1): void {
    for (let k = 0; k < t; k++) this.rect(x, y + k, w, 1, c);
  }
  vline(x: number, y: number, h: number, c: RGB, t = 1): void {
    for (let k = 0; k < t; k++) this.rect(x + k, y, 1, h, c);
  }
  line(x0: number, y0: number, x1: number, y1: number, c: RGB): void {
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy, x = x0, y = y0;
    for (;;) {
      this.px(x, y, c);
      if (x === x1 && y === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x += sx; }
      if (e2 < dx) { err += dx; y += sy; }
    }
  }
  circle(cx: number, cy: number, r: number, c: RGB, fill: boolean): void {
    for (let y = -r; y <= r; y++)
      for (let x = -r; x <= r; x++) {
        const d = x * x + y * y;
        if (fill ? d <= r * r : d <= r * r && d >= (r - 1) * (r - 1))
          this.px(cx + x, cy + y, c);
      }
  }
  // Filled polygon (even-odd scanline).
  poly(pts: [number, number][], c: RGB): void {
    let minY = H, maxY = 0;
    for (const [, y] of pts) { if (y < minY) minY = y; if (y > maxY) maxY = y; }
    for (let y = Math.max(0, minY); y <= Math.min(H - 1, maxY); y++) {
      const xs: number[] = [];
      for (let i = 0; i < pts.length; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
        if ((y0 <= y && y1 > y) || (y1 <= y && y0 > y)) {
          xs.push(Math.round(x0 + ((y - y0) / (y1 - y0)) * (x1 - x0)));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let x = xs[k]; x <= xs[k + 1]; x++) this.px(x, y, c);
    }
  }
  // Triangle (filled).
  tri(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, c: RGB): void {
    this.poly([[x0, y0], [x1, y1], [x2, y2]], c);
  }
  text(s: string, x: number, y: number, scale: number, c: RGB): void {
    let cx = x;
    for (const ch of s) {
      const g = FONT[ch] ?? FONT["?"];
      for (let r = 0; r < 7; r++)
        for (let col = 0; col < 5; col++)
          if (g[r][col] === "1")
            for (let dy = 0; dy < scale; dy++)
              for (let dx = 0; dx < scale; dx++)
                this.px(cx + col * scale + dx, y + r * scale + dy, c);
      cx += CHAR_W * scale;
    }
  }
  // Bold-ish text: draw twice, 1px offset (scaled).
  textB(s: string, x: number, y: number, scale: number, c: RGB): void {
    this.text(s, x, y, scale, c);
    this.text(s, x + Math.max(1, Math.floor(scale / 2)), y, scale, c);
  }
  textCenter(s: string, cx: number, y: number, scale: number, c: RGB): void {
    this.text(s, cx - Math.floor(textWidth(s, scale) / 2), y, scale, c);
  }
  textCenterB(s: string, cx: number, y: number, scale: number, c: RGB): void {
    this.textB(s, cx - Math.floor(textWidth(s, scale) / 2), y, scale, c);
  }
}

// Word-wrap: greedy, returns lines that fit maxChars.
function wrap(s: string, maxChars: number): string[] {
  const words = s.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if (cur === "") { cur = w; continue; }
    if (cur.length + 1 + w.length <= maxChars) cur += " " + w;
    else { lines.push(cur); cur = w; }
  }
  if (cur !== "") lines.push(cur);
  return lines;
}

// ---------------------------------------------------------------------------
// PNG encoder (filter 0, zlib deflate). Deterministic: same pixels -> same bytes.
// ---------------------------------------------------------------------------
const CRC_TABLE: number[] = (() => {
  const t: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, "ascii"), data])), 8 + data.length);
  return out;
}

function encodePNG(cv: Canvas): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0; // filter: none
    cv.buf.copy(raw, y * (1 + W * 3) + 1, y * W * 3, (y + 1) * W * 3);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type RGB
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const idat = zlib.deflateSync(raw, { level: 9 });
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return Buffer.concat([sig, chunk("IHDR", ihdr), chunk("IDAT", idat), chunk("IEND", Buffer.alloc(0))]);
}

// ---------------------------------------------------------------------------
// THE NEWS — verified against live sources on 4 December 2026.
// Full stories 1-4; also-on stories 5-17. Every story names its source.
// Dates: the page sums up the news as reported on Friday 4 December 2026
// (the morning editions); the date-check box excludes earlier days' stories.
// ---------------------------------------------------------------------------
interface FullStory {
  n: number; place: string; headline: string; body: string; source: string;
}
const FULL: FullStory[] = [
  {
    n: 1, place: "NEW DELHI",
    headline: "INDIA VOTES FOR MORE WOMEN IN PARLIAMENT",
    body: "Rajya Sabha passes women's quota bills 177-65. Lok Sabha grows to 850 seats; a third for women from 2029.",
    source: "SOURCE: THE HINDU BUSINESSLINE",
  },
  {
    n: 2, place: "KATHMANDU",
    headline: "NEPAL DECLARES 3,915 FLOOD MISSING DEAD",
    body: "Nepal declares 3,915 missing in August floods dead. Toll now 5,366 - worst disaster since the 2015 quake.",
    source: "SOURCE: REUTERS",
  },
  {
    n: 3, place: "JAYAPURA",
    headline: "PAPUA RIOTS KILL AT LEAST 38 AFTER PROTESTS",
    body: "At least 38 dead, 80 hurt as riots sweep six regions after independence protests. Over 9,000 flee their homes.",
    source: "SOURCE: AMNESTY / REUTERS",
  },
  {
    n: 4, place: "SAUDI ARABIA",
    headline: "SYRIA'S NAVY CHIEF KILLED AT SAUDI BASE",
    body: "Navy chief al-Saud and three officers die at a Saudi base. Ministries say accident; AP reports a Houthi strike.",
    source: "SOURCE: REUTERS / AP",
  },
];

interface AlsoOn { n: number; line: string; lon: number; lat: number; }
const ALSO: AlsoOn[] = [
  { n: 5, line: "M5.5 quake hits Corum, felt in Ankara (AFAD)", lon: 34.8, lat: 40.5 },
  { n: 6, line: "EU summer heat cost EUR112bn, 2x 2025 (ECB)", lon: 4.35, lat: 50.85 },
  { n: 7, line: "Record El Nino to peak Dec-Jan (WMO)", lon: 155, lat: 0 },
  { n: 8, line: "Nvidia chief grilled in US Senate (AP)", lon: -77, lat: 38.9 },
  { n: 9, line: "UN: $2.8bn gap to stop Horn famine (UN)", lon: 45.3, lat: 2.0 },
  { n: 10, line: "Chess Game 9 today, Sindarov up 5-3 (FIDE)", lon: 6.1, lat: 46.2 },
  { n: 11, line: "Nobel chief ousted; Trump reacts (Reuters)", lon: 10.75, lat: 59.9 },
  { n: 12, line: "Sudan hails UAE exit from Quad (Reuters)", lon: 32.5, lat: 15.6 },
  { n: 13, line: "US infant dies of congenital measles (DHS)", lon: -89.5, lat: 44.5 },
  { n: 14, line: "Russia summons French, UK envoys (EU Issue)", lon: 37.6, lat: 55.75 },
  { n: 15, line: "Eisenkot faces Dec 6 deadline (Dumpling)", lon: 35.2, lat: 31.8 },
  { n: 16, line: "2nd Oregon dairy worker has H5N1 (Dumpling)", lon: -120.5, lat: 44 },
  { n: 17, line: "DRC-Uganda rift strains joint ops (Dumpling)", lon: 15.3, lat: -4.3 },
];

// Full-story pins (lon/lat of the dateline place).
const FULL_PINS: [number, number][] = [
  [77, 28.6], [85.3, 27.7], [140.7, -2.5], [46.7, 24.6],
];

const NUMBERS: [string, string][] = [
  ["5,366", "NEPAL TOLL"],
  ["850", "LOK SABHA SEATS"],
  ["38", "PAPUA DEAD"],
  ["5.5", "CORUM QUAKE"],
  ["112BN", "EU HEAT COST"],
  ["$2.8BN", "HORN AID GAP"],
];
// Six number boxes across the top of the page.
const REGIONS: [string, number][] = [
  ["ASIA", 4], ["EUROPE", 4], ["AFRICA", 3], ["AMERICAS", 3], ["MID EAST", 2], ["GLOBAL", 1],
];

const TIMELINE: [string, string][] = [
  ["00:00", "Friday opens; Asia leads with Nepal"],
  ["13:30", "US jobs report for November due"],
  ["14:00", "Chess Game 9: Sindarov v Gukesh, Geneva"],
  ["6 DEC", "Eisenkot deadline to form government"],
  ["10 DEC", "Nobel Peace Prize ceremony in Oslo"],
];

const DATE_CHECK: [string, string][] = [
  ["29-30 NOV", "M7.4 quake off Alaska, no wave"],
  ["1 DEC", "M6.8 quake in Chiapas; 7 hurt"],
  ["1 DEC", "Migrant boat off Mauritania; 224 dead"],
  ["2 DEC", "UAE quits the Sudan Quad"],
];

// ---------------------------------------------------------------------------
// Scene illustrations. Each is drawn in code inside its box (x, y, w, h)
// and must read as its scene at small size: big shapes, strong contrast.
// ---------------------------------------------------------------------------
const SKY: RGB = [188, 214, 232];
const SEA: RGB = [127, 176, 216];
const DEEPSEA: RGB = [70, 120, 170];
const LAND: RGB = [217, 201, 163];
const GREEN: RGB = [86, 130, 80];
const ORANGE: RGB = [224, 122, 32];
const FIRE: RGB = [226, 88, 34];
const SMOKE: RGB = [120, 118, 112];
const WHITE: RGB = [250, 248, 242];
const DARK: RGB = [52, 52, 52];
const SAFFRON: RGB = [255, 153, 51];
const FLAGREEN: RGB = [19, 136, 8];

// 1. INDIA — parliament building with dome, colonnade and flag; vote board.
function drawIndia(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, SKY);
  cv.rect(x, y + h - 22, w, 22, GREEN); // lawn
  // Main block.
  cv.rect(x + 70, y + 44, w - 140, 30, [232, 222, 198]);
  cv.rect(x + 70, y + 44, w - 140, 6, [200, 186, 158]);
  // Dome (half-dome above the roofline, sits on the roof).
  cv.circle(x + w / 2, y + 46, 24, [176, 140, 96], true);
  cv.rect(x + w / 2 - 24, y + 46, 48, 28, [232, 222, 198]);
  cv.rect(x + w / 2 - 24, y + 44, 48, 6, [200, 186, 158]);
  cv.rect(x + w / 2 - 2, y + 16, 4, 8, [176, 140, 96]);
  // Colonnade: 7 columns across the front.
  for (let i = 0; i < 7; i++) {
    const cx = x + 96 + i * Math.floor((w - 192) / 6);
    cv.rect(cx, y + 52, 7, 22, [110, 94, 70]);
  }
  // Flag on a pole.
  cv.vline(x + w / 2 + 40, y + 8, 34, INK, 2);
  cv.rect(x + w / 2 + 42, y + 8, 30, 7, SAFFRON);
  cv.rect(x + w / 2 + 42, y + 15, 30, 7, WHITE);
  cv.rect(x + w / 2 + 42, y + 22, 30, 7, FLAGREEN);
  // Vote board: 177-65 (clear of the story-number badge at top left).
  cv.rect(x + 34, y + 10, 100, 30, INK);
  cv.text("177-65", x + 40, y + 17, 2, WHITE);
  cv.text("AYES-NOES", x + 36, y + 31, 1, WHITE);
}

// 2. NEPAL — Himalayan peaks, river valley, village houses.
function drawNepal(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, SKY);
  // Snow peaks.
  cv.tri(x + 30, y + h - 30, x + 130, y + 8, x + 230, y + h - 30, [238, 240, 244]);
  cv.tri(x + 150, y + h - 30, x + 260, y + 22, x + 370, y + h - 30, [226, 230, 236]);
  cv.tri(x + 300, y + h - 30, x + 390, y + 2, x + 470, y + h - 30, [238, 240, 244]);
  // Rock faces under the snow.
  cv.tri(x + 30, y + h - 30, x + 130, y + 8, x + 150, y + h - 30, [150, 140, 128]);
  cv.tri(x + 300, y + h - 30, x + 390, y + 2, x + 410, y + h - 30, [150, 140, 128]);
  // Valley floor + river.
  cv.rect(x, y + h - 30, w, 30, LAND);
  cv.rect(x, y + h - 18, w, 8, DEEPSEA);
  // Village houses.
  for (let i = 0; i < 4; i++) {
    const hx = x + 36 + i * 52;
    cv.rect(hx, y + h - 44, 34, 16, [164, 92, 60]);
    cv.tri(hx - 3, y + h - 44, hx + 17, y + h - 56, hx + 37, y + h - 44, RED);
  }
  // Memorial figure: 5,366.
  cv.rect(x + w - 118, y + 10, 104, 28, INK);
  cv.text("5,366", x + w - 110, y + 17, 2, WHITE);
}

// 3. PAPUA — village houses with fire and smoke columns.
function drawPapua(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [214, 196, 160]);
  cv.rect(x, y + h - 24, w, 24, [96, 110, 74]); // ground
  // Houses in a row.
  for (let i = 0; i < 5; i++) {
    const hx = x + 30 + i * 88;
    cv.rect(hx, y + h - 62, 58, 38, [150, 118, 82]);
    cv.tri(hx - 5, y + h - 62, hx + 29, y + h - 82, hx + 63, y + h - 62, [120, 60, 44]);
    cv.rect(hx + 22, y + h - 46, 14, 22, DARK);
  }
  // Flames on two houses.
  for (const fx of [x + 52, x + 316]) {
    cv.tri(fx - 16, y + h - 66, fx, y + h - 108, fx + 16, y + h - 66, FIRE);
    cv.tri(fx - 9, y + h - 66, fx, y + h - 92, fx + 9, y + h - 66, ORANGE);
  }
  // Smoke columns.
  for (const sx of [x + 130, x + 240, x + 390]) {
    cv.circle(sx, y + 26, 12, SMOKE, true);
    cv.circle(sx + 8, y + 44, 15, SMOKE, true);
    cv.circle(sx - 6, y + 62, 10, SMOKE, true);
  }
  // Tag: 38 dead.
  cv.rect(x + w - 92, y + 10, 78, 28, RED);
  cv.text("38 DEAD", x + w - 86, y + 17, 2, WHITE);
}

// 4. SYRIA / SAUDI — grey warship on the sea under a hot sun.
function drawShip(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, SKY);
  cv.circle(x + w - 60, y + 26, 20, [250, 214, 120], true); // sun
  cv.rect(x, y + h - 44, w, 44, SEA);
  cv.rect(x, y + h - 38, w, 4, DEEPSEA);
  // Hull.
  cv.poly([[x + 60, y + h - 44], [x + 420, y + h - 44], [x + 400, y + h - 20], [x + 84, y + h - 20]], [96, 100, 104]);
  // Deck + bridge tower + mast.
  cv.rect(x + 150, y + h - 78, 150, 34, [120, 124, 128]);
  cv.rect(x + 250, y + h - 96, 44, 18, [120, 124, 128]);
  cv.vline(x + 320, y + h - 118, 44, INK, 3);
  cv.rect(x + 320, y + h - 118, 26, 10, RED); // ensign
  // Gun turret.
  cv.rect(x + 90, y + h - 66, 44, 22, [88, 92, 96]);
  cv.line(x + 90, y + h - 58, x + 62, y + h - 66, INK);
  // Wake.
  for (let i = 0; i < 5; i++) cv.rect(x + 20 + i * 18, y + h - 14 + (i % 2) * 4, 26, 3, WHITE);
  // Tag: 4 OFFICERS.
  cv.rect(x + 14, y + 10, 128, 28, INK);
  cv.text("4 OFFICERS", x + 20, y + 17, 2, WHITE);
}

// ---------------------------------------------------------------------------
// World map: rough continent polygons in lon/lat, drawn equirectangular.
// ---------------------------------------------------------------------------
type LonLat = [number, number];
const CONTINENTS: LonLat[][] = [
  // North America
  [[-168, 66], [-150, 70], [-135, 69], [-125, 71], [-110, 68], [-95, 69], [-85, 66], [-80, 73], [-70, 62], [-60, 55], [-55, 47], [-60, 45], [-70, 42], [-75, 35], [-81, 26], [-84, 30], [-90, 21], [-97, 26], [-105, 20], [-97, 16], [-92, 15], [-83, 9], [-79, 9], [-86, 12], [-92, 14], [-97, 16], [-105, 20], [-110, 23], [-114, 28], [-117, 33], [-122, 37], [-125, 42], [-124, 48], [-130, 55], [-140, 60], [-150, 61], [-158, 58], [-165, 60], [-168, 66]],
  // South America
  [[-79, 9], [-75, 11], [-70, 12], [-62, 10], [-55, 6], [-50, 0], [-44, -3], [-35, -8], [-38, -15], [-40, -22], [-48, -28], [-53, -33], [-58, -38], [-62, -41], [-65, -45], [-68, -50], [-70, -54], [-73, -50], [-73, -44], [-72, -37], [-70, -30], [-70, -19], [-75, -15], [-79, -8], [-81, -4], [-80, 2], [-79, 9]],
  // Africa
  [[-17, 15], [-16, 20], [-15, 27], [-10, 31], [-6, 34], [0, 36], [10, 37], [11, 34], [20, 32], [25, 32], [30, 31], [32, 31], [34, 28], [36, 22], [38, 18], [40, 15], [44, 11], [48, 11], [51, 12], [48, 5], [42, -1], [40, -8], [38, -15], [35, -20], [33, -26], [30, -30], [28, -33], [20, -35], [16, -33], [12, -30], [12, -18], [9, -1], [9, 4], [4, 6], [-8, 5], [-13, 8], [-17, 15]],
  // Europe
  [[-10, 36], [-9, 38], [-9, 43], [-4, 44], [-2, 47], [-4, 48], [0, 50], [2, 51], [5, 53], [8, 55], [8, 57], [10, 59], [12, 56], [18, 56], [21, 55], [21, 59], [24, 60], [28, 61], [30, 62], [30, 66], [32, 70], [40, 68], [44, 68], [48, 66], [47, 62], [44, 58], [40, 56], [38, 51], [35, 48], [33, 46], [30, 46], [28, 44], [26, 41], [23, 40], [23, 36], [20, 39], [19, 42], [15, 44], [12, 44], [8, 44], [5, 43], [3, 42], [0, 39], [-2, 37], [-6, 36], [-9, 37], [-10, 36]],
  // Asia
  [[40, 68], [44, 68], [50, 69], [55, 69], [60, 69], [66, 70], [70, 72], [75, 73], [80, 73], [85, 74], [90, 75], [95, 76], [100, 77], [105, 77], [110, 74], [115, 73], [120, 73], [125, 72], [130, 72], [135, 72], [140, 72], [145, 72], [150, 71], [155, 70], [160, 66], [162, 62], [160, 58], [156, 52], [150, 55], [142, 52], [140, 46], [138, 40], [135, 35], [130, 33], [127, 35], [124, 39], [122, 38], [120, 32], [122, 28], [120, 23], [114, 22], [110, 20], [108, 18], [106, 10], [104, 9], [100, 8], [98, 10], [97, 16], [94, 18], [92, 21], [89, 22], [87, 21], [84, 19], [80, 15], [80, 8], [77, 8], [75, 12], [73, 18], [72, 20], [70, 22], [67, 25], [62, 25], [58, 26], [55, 26], [52, 26], [50, 29], [48, 30], [45, 29], [43, 32], [41, 35], [39, 37], [36, 36], [35, 33], [36, 31], [38, 32], [40, 34], [42, 38], [40, 40], [40, 42], [38, 46], [38, 48], [40, 50], [42, 52], [44, 56], [44, 60], [42, 64], [40, 68]],
  // Australia
  [[113, -22], [114, -28], [115, -32], [116, -35], [120, -34], [124, -33], [129, -32], [132, -32], [135, -35], [137, -35], [140, -38], [144, -38], [147, -39], [150, -37], [153, -32], [153, -27], [150, -23], [147, -19], [143, -15], [142, -11], [140, -17], [136, -15], [135, -12], [132, -12], [130, -13], [127, -14], [124, -16], [122, -18], [118, -20], [115, -21], [113, -22]],
];

// ---------------------------------------------------------------------------
// Page layout (1024 x 1024).
// ---------------------------------------------------------------------------
const MX = 24;            // side margin
const CW = 1024 - 2 * MX; // content width = 976

function sectionHeader(cv: Canvas, x: number, y: number, s: string): void {
  cv.textB(s, x, y, 3, RED);
  cv.hline(x, y + 24, textWidth(s, 3) + 6, RED, 2);
}

function drawMasthead(cv: Canvas): void {
  cv.hline(MX, 14, CW, INK, 3);
  cv.textCenterB("THE WORLD IN ONE DAY", 512, 26, 5, INK);
  cv.textCenter("FRIDAY 4 DECEMBER 2026", 512, 66, 3, RED);
  cv.textCenter(
    "17 STORIES - 6 REGIONS - AS REPORTED ON FRIDAY 4 DECEMBER 2026",
    512, 92, 2, INK
  );
  cv.hline(MX, 110, CW, INK, 3);
}

function drawNumberStrip(cv: Canvas): void {
  const y = 118, h = 70, gap = 8;
  const bw = (CW - gap * (NUMBERS.length - 1)) / NUMBERS.length;
  NUMBERS.forEach(([num, label], i) => {
    const x = MX + i * (bw + gap);
    cv.rect(x, y, bw, h, LIGHT);
    cv.rect(x, y, bw, 3, RED);
    const ns = num.length > 5 ? 4 : 5;
    cv.textCenterB(num, x + bw / 2, y + 8, ns, INK);
    const lns = wrap(label, Math.floor((bw - 12) / 12));
    lns.forEach((ln, k) =>
      cv.textCenter(ln, x + bw / 2, y + 44 + k * 12, 2, GREY));
  });
}

function drawRegionBars(cv: Canvas): void {
  const y = 192;
  cv.textB("WHERE THE NEWS IS FROM", MX, y, 2, INK);
  const cellW = CW / REGIONS.length;
  REGIONS.forEach(([name, count], i) => {
    const x = Math.round(MX + i * cellW);
    cv.text(name, x, y + 20, 2, INK);
    const bw = count * 22;
    cv.rect(x, y + 36, bw, 8, BLUE);
    cv.text(String(count), x + bw + 6, y + 33, 2, RED);
  });
  cv.hline(MX, y + 50, CW, INK, 1);
}

function drawFullStory(cv: Canvas, s: FullStory, x: number, y: number, w: number): void {
  const IH = 96; // illustration height
  const drawFn = [drawIndia, drawNepal, drawPapua, drawShip][s.n - 1];
  drawFn(cv, x, y, w, IH);
  // Number badge + place tag on the illustration.
  cv.rect(x, y, 26, 26, RED);
  cv.textCenter(String(s.n), x + 13, y + 6, 2, WHITE);
  const tagW = textWidth(s.place, 2) + 12;
  cv.rect(x + w - tagW, y + IH - 20, tagW, 20, INK);
  cv.text(s.place, x + w - tagW + 6, y + IH - 16, 2, WHITE);
  // Headline (2 lines, scale 3).
  const hl = wrap(s.headline, Math.floor(w / 18));
  hl.slice(0, 2).forEach((ln, k) => cv.textB(ln, x, y + IH + 8 + k * 22, 3, INK));
  // Body (3 lines, scale 2).
  const bl = wrap(s.body, Math.floor(w / 12));
  bl.slice(0, 3).forEach((ln, k) =>
    cv.text(ln, x, y + IH + 8 + 2 * 22 + 4 + k * 15, 2, INK));
  // Source line.
  cv.text(s.source, x, y + IH + 8 + 2 * 22 + 4 + 3 * 15 + 2, 2, RED);
}

function drawAlsoOn(cv: Canvas, x: number, y: number, w: number): number {
  cv.textB("ALSO ON", x, y, 2, RED);
  cv.hline(x, y + 17, textWidth("ALSO ON", 2) + 6, RED, 2);
  let cy = y + 24;
  for (const a of ALSO) {
    cv.textB(String(a.n) + ".", x, cy, 2, RED);
    cv.text(a.line, x + 30, cy, 2, INK);
    cy += 14;
  }
  return cy;
}

function drawTimeline(cv: Canvas, x: number, y: number, w: number): number {
  cv.textB("TODAY IN UTC", x, y, 2, RED);
  cv.hline(x, y + 17, textWidth("TODAY IN UTC", 2) + 6, RED, 2);
  let cy = y + 24;
  for (const [t, what] of TIMELINE) {
    cv.textB(t, x, cy, 2, BLUE);
    cv.text(what, x + 78, cy, 2, INK);
    cy += 14;
  }
  return cy;
}

// Map: equirectangular, lon -180..180, lat 75..-60.
function drawMap(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [203, 226, 240]);
  const px = (lon: number) => x + ((lon + 180) / 360) * w;
  const py = (lat: number) => y + ((75 - lat) / 135) * h;
  for (const cont of CONTINENTS) {
    cv.poly(cont.map(([lo, la]) => [Math.round(px(lo)), Math.round(py(la))] as [number, number]), TAN);
  }
  // Pins: [number, lon, lat, dx, dy] — dx/dy spread crowded clusters.
  const pins: [number, number, number, number, number][] = [
    [1, 77, 28.6, -9, 7], [2, 85.3, 27.7, 9, -7],
    [3, 140.7, -2.5, 0, 0], [4, 46.7, 24.6, 11, -9],
    [5, 34.8, 40.5, -11, -9], [6, 4.35, 50.85, -9, -9],
    [7, 155, 0, 10, -8], [8, -77, 38.9, 10, 8],
    [9, 45.3, 2.0, 0, 0], [10, 6.1, 46.2, 9, 9],
    [11, 10.75, 59.9, 12, -4], [12, 32.5, 15.6, 0, 0],
    [13, -89.5, 44.5, -9, -7], [14, 37.6, 55.75, 0, 0],
    [15, 35.2, 31.8, 10, 10], [16, -120.5, 44, 0, 0],
    [17, 15.3, -4.3, 0, 0],
  ];
  for (const [n, lo, la, dx, dy] of pins) {
    const tx = Math.round(px(lo)), ty = Math.round(py(la));
    const cx = tx + dx, cy = ty + dy;
    if (dx !== 0 || dy !== 0) cv.line(tx, ty, cx, cy, INK);
    cv.circle(cx, cy, 8, WHITE, true);
    cv.circle(cx, cy, 7, RED, true);
    const ns = String(n);
    cv.text(ns, cx - Math.floor(textWidth(ns, 1) / 2), cy - 4, 1, WHITE);
  }
}

function drawDateCheck(cv: Canvas, x: number, y: number, w: number): void {
  cv.rect(x, y, w, 156, LIGHT);
  cv.rect(x, y, w, 3, RED);
  cv.textB("NOT TODAY - LEFT OUT", x + 10, y + 10, 2, RED);
  cv.text("Big stories from other days:", x + 10, y + 28, 2, INK);
  let cy = y + 48;
  for (const [d, what] of DATE_CHECK) {
    cv.textB(d, x + 10, cy, 2, BLUE);
    const lns = wrap(what, 20);
    lns.slice(0, 2).forEach((ln, k) => cv.text(ln, x + 124, cy + k * 13, 2, INK));
    cy += 26;
  }
}

function main(): void {
  const cv = new Canvas();
  drawMasthead(cv);
  drawNumberStrip(cv);
  drawRegionBars(cv);

  const storyW = (CW - 24) / 2;
  const row1Y = 246, row2Y = 466;
  drawFullStory(cv, FULL[0], MX, row1Y, storyW);
  drawFullStory(cv, FULL[1], MX + storyW + 24, row1Y, storyW);
  drawFullStory(cv, FULL[2], MX, row2Y, storyW);
  drawFullStory(cv, FULL[3], MX + storyW + 24, row2Y, storyW);

  // Bottom band.
  const by = 692;
  cv.hline(MX, by - 8, CW, INK, 2);
  const leftW = 576;
  const afterAlso = drawAlsoOn(cv, MX, by, leftW);
  drawTimeline(cv, MX, afterAlso + 6, leftW);
  const rightX = MX + leftW + 20, rightW = CW - leftW - 20;
  cv.textB("THE WORLD AT A GLANCE", rightX, by, 2, INK);
  cv.text("Pins match the numbered stories.", rightX, by + 18, 2, GREY);
  drawMap(cv, rightX, by + 38, rightW, 110);
  drawDateCheck(cv, rightX, by + 156, rightW);

  // Footer.
  cv.textCenter("EVERY STORY NAMES ITS SOURCE - ALL FACTS CHECKED AGAINST LIVE REPORTS, 4 DEC 2026",
    512, 1008, 1, GREY);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  fs.mkdirSync(outDir, { recursive: true });
  const out = path.join(outDir, "entry.png");
  fs.writeFileSync(out, encodePNG(cv));
  const st = fs.statSync(out);
  console.log(`wrote ${out} (${st.size} bytes, 1024x1024)`);
}

main();
