/**
 * Chibi-Gesicht als Canvas-Textur (Augen, Brauen, Wangen, Mund) – normal, blinzelnd oder mit
 * Manga-Gesichtsausdruck (`Mood`, siehe `data/manga.ts`): ^^-Augen, Glitzeraugen, rote Wangen-Striche, >< …
 *
 * Leinwand 512×384, gezeichnet wird in halber Auflösung (256×192).
 */
import type { Appearance } from '../core/appearance';
import { mulberry32 } from '../core/rng';
import type { Mood } from '../data/manga';
import { darken } from '../style/palette';

const INK = '#3d2d33';
const EYE_Y = 80;
const EYES = [94, 162] as const;

type EyeStyle = 'offen' | 'zu' | 'freude' | 'glitzer' | 'verlegen' | 'staunen' | 'halb' | 'kringel' | 'sanft';
type MouthStyle = 'normal' | 'offen' | 'klein' | 'wellig' | 'schmoll' | 'schuechtern';
type BrowStyle = 'normal' | 'boese' | 'besorgt' | 'hoch';

interface FaceParts {
  eyes: EyeStyle;
  mouth: MouthStyle;
  brows: BrowStyle;
  /** rote Wangen-Striche (Manga-Erröten) */
  blushLines: boolean;
}

function partsFor(blink: boolean, mood: Mood | null): FaceParts {
  switch (mood) {
    case 'freude':
      return { eyes: 'freude', mouth: 'offen', brows: 'normal', blushLines: false };
    case 'glitzer':
      return { eyes: 'glitzer', mouth: 'offen', brows: 'hoch', blushLines: false };
    case 'rot':
      return { eyes: 'sanft', mouth: 'schuechtern', brows: 'besorgt', blushLines: true };
    case 'verlegen':
      return { eyes: 'verlegen', mouth: 'offen', brows: 'besorgt', blushLines: true };
    case 'schweiss':
      return { eyes: 'offen', mouth: 'wellig', brows: 'besorgt', blushLines: false };
    case 'schmoll':
      return { eyes: 'halb', mouth: 'schmoll', brows: 'boese', blushLines: false };
    case 'staunen':
      return { eyes: 'staunen', mouth: 'klein', brows: 'hoch', blushLines: false };
    case 'beschwipst':
      return { eyes: 'sanft', mouth: 'wellig', brows: 'normal', blushLines: true };
    case 'kringel':
      return { eyes: 'kringel', mouth: 'wellig', brows: 'besorgt', blushLines: false };
    default:
      return { eyes: blink ? 'zu' : 'offen', mouth: 'normal', brows: 'normal', blushLines: false };
  }
}

/** Ein vierzackiger Glitzerstern */
function sparkle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

function drawEye(ctx: CanvasRenderingContext2D, a: Appearance, style: EyeStyle, x: number, side: -1 | 1) {
  const y = EYE_Y;
  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;
  switch (style) {
    case 'zu':
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x - 14, y);
      ctx.quadraticCurveTo(x, y + 10, x + 14, y);
      ctx.stroke();
      return;
    case 'freude':
      // ^^ – fröhlich zugekniffen
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(x - 15, y + 6);
      ctx.quadraticCurveTo(x, y - 16, x + 15, y + 6);
      ctx.stroke();
      return;
    case 'sanft':
      // weich lächelnde Augen (schüchtern / beschwipst)
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x - 14, y + 3);
      ctx.quadraticCurveTo(x, y - 8, x + 14, y + 3);
      ctx.stroke();
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + side * 14, y + 3);
      ctx.lineTo(x + side * 19, y - 1);
      ctx.stroke();
      return;
    case 'verlegen':
      // > <  (das linke Auge zeigt nach rechts, das rechte nach links)
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(x + side * 13, y - 12);
      ctx.lineTo(x - side * 11, y);
      ctx.lineTo(x + side * 13, y + 12);
      ctx.stroke();
      return;
    case 'kringel': {
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const t = (i / 48) * Math.PI * 5;
        const r = 2 + (i / 48) * 14;
        const px = x + Math.cos(t * side) * r;
        const py = y + Math.sin(t * side) * r * 1.15;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      return;
    }
    case 'staunen':
      // große weiße Augen, kleine Pupille
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(x, y, 14, 19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(x, y + 2, 5, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      return;
    default:
      break;
  }
  // offen / halb / glitzer: Augenweiß angedeutet, Iris in Augenfarbe, Pupille, Glanzlichter
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.ellipse(x, y, 13.5, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = a.eyeColor;
  ctx.beginPath();
  ctx.ellipse(x, y + 3, 10, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = darken(a.eyeColor, 0.55);
  ctx.beginPath();
  ctx.ellipse(x, y + 4, 5.5, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  if (style === 'glitzer') {
    // Glitzeraugen: große Sterne statt runder Glanzlichter
    sparkle(ctx, x - 3, y - 4, 10);
    sparkle(ctx, x + 5, y + 9, 5);
    ctx.beginPath();
    ctx.arc(x - 7, y + 7, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(x - 5, y - 6, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 5, y + 8, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  if (style === 'halb') {
    // halb geschlossen (schmollen): Lid in Hautfarbe, gerade Lidkante
    ctx.fillStyle = a.skinTone;
    ctx.fillRect(x - 20, y - 26, 40, 22);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(x - 15, y - 4 + side * 1.5);
    ctx.lineTo(x + 15, y - 4 - side * 1.5);
    ctx.stroke();
    return;
  }
  // obere Lidlinie (mit kleinem Wimpernschwung)
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, y + 2, 16, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
}

function drawBrows(ctx: CanvasRenderingContext2D, a: Appearance, style: BrowStyle) {
  const browColor = darken(a.hairStyle === 'kurzgeschoren' ? a.beardColor || a.hairColor : a.hairColor, 0.15);
  ctx.strokeStyle = browColor;
  ctx.lineWidth = a.beard !== 'keiner' || a.height > 1.1 ? 5.5 : 4.2;
  for (const [i, x] of EYES.entries()) {
    // „innen“ = zur Nase hin
    const inner = i === 0 ? 1 : -1;
    const y = EYE_Y;
    ctx.beginPath();
    if (style === 'boese') {
      ctx.moveTo(x - inner * 15, y - 32);
      ctx.lineTo(x + inner * 14, y - 22);
    } else if (style === 'besorgt') {
      ctx.moveTo(x - inner * 15, y - 25);
      ctx.quadraticCurveTo(x, y - 31, x + inner * 14, y - 35);
    } else {
      const lift = style === 'hoch' ? 8 : 0;
      ctx.moveTo(x - 15, y - 26 - lift);
      ctx.quadraticCurveTo(x, y - 35 - lift, x + 15, y - 27 - lift);
    }
    ctx.stroke();
  }
}

function drawMouth(ctx: CanvasRenderingContext2D, a: Appearance, style: MouthStyle) {
  // Mit Bart sitzt der Mund in der Lücke zwischen Schnurrbart und Bart
  const my = a.beard === 'voll' || a.beard === 'kurz' || a.beard === 'stoppel' ? EYE_Y + 43 : EYE_Y + 40;
  const lip = darken(a.skinTone, 0.55);
  const smile = style === 'normal' ? (a.smile === 'laecheln' ? 'laecheln' : 'grinsen') : style;
  ctx.strokeStyle = lip;
  ctx.lineWidth = 4.5;
  switch (smile) {
    case 'laecheln':
      ctx.beginPath();
      ctx.moveTo(115, my);
      ctx.quadraticCurveTo(128, my + 10, 141, my);
      ctx.stroke();
      return;
    case 'schuechtern':
      ctx.beginPath();
      ctx.moveTo(120, my + 1);
      ctx.quadraticCurveTo(128, my + 7, 136, my + 1);
      ctx.stroke();
      return;
    case 'wellig':
      ctx.beginPath();
      ctx.moveTo(114, my + 3);
      ctx.quadraticCurveTo(119, my - 2, 124, my + 3);
      ctx.quadraticCurveTo(129, my + 8, 134, my + 3);
      ctx.quadraticCurveTo(139, my - 2, 142, my + 2);
      ctx.stroke();
      return;
    case 'schmoll':
      ctx.beginPath();
      ctx.moveTo(119, my + 5);
      ctx.quadraticCurveTo(128, my - 3, 137, my + 5);
      ctx.stroke();
      return;
    case 'klein':
      ctx.fillStyle = '#7a3b45';
      ctx.beginPath();
      ctx.ellipse(128, my + 3, 6, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      return;
    case 'offen': {
      // weit offenes, fröhliches Lachen (D-Form) mit Zunge
      const w = 17;
      ctx.fillStyle = '#7a3b45';
      ctx.beginPath();
      ctx.moveTo(128 - w, my - 3);
      ctx.lineTo(128 + w, my - 3);
      ctx.quadraticCurveTo(128 + w, my + 20, 128, my + 21);
      ctx.quadraticCurveTo(128 - w, my + 20, 128 - w, my - 3);
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#f28aa0';
      ctx.beginPath();
      ctx.ellipse(128, my + 18, 11, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }
    default: {
      // offenes Grinsen (mit Zähnen, ggf. mit Zahnlücke)
      const w = a.smile === 'zahnluecke' ? 21 : 18;
      ctx.fillStyle = '#7a3b45';
      ctx.beginPath();
      ctx.moveTo(128 - w, my - 2);
      ctx.quadraticCurveTo(128, my - 5, 128 + w, my - 2);
      ctx.quadraticCurveTo(128, my + 22, 128 - w, my - 2);
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#fffaf2';
      ctx.fillRect(128 - w, my - 6, w * 2, 9);
      if (a.smile === 'zahnluecke') {
        ctx.fillStyle = '#7a3b45';
        ctx.fillRect(124.5, my - 6, 7, 9);
      }
      ctx.fillStyle = '#f28aa0';
      ctx.beginPath();
      ctx.ellipse(128, my + 13, 9, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

/** Zeichnet das Gesicht: normal, blinzelnd oder mit einem Manga-Ausdruck */
export function drawFace(a: Appearance, blink: boolean, mood: Mood | null = null): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d') as CanvasRenderingContext2D;
  ctx.scale(2, 2);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const parts = partsFor(blink, mood);

  // Wangen
  if (a.blush || parts.blushLines) {
    ctx.fillStyle = parts.blushLines ? 'rgba(255, 110, 135, 0.55)' : 'rgba(255, 130, 150, 0.42)';
    for (const x of [64, 192]) {
      ctx.beginPath();
      ctx.ellipse(x, EYE_Y + 32, parts.blushLines ? 22 : 19, parts.blushLines ? 11 : 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (parts.blushLines) {
    // Manga-Erröten: schräge Striche auf den Wangen
    ctx.strokeStyle = 'rgba(214, 60, 90, 0.85)';
    ctx.lineWidth = 2.6;
    for (const x of [64, 192]) {
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(x + i * 9 + 3, EYE_Y + 25);
        ctx.lineTo(x + i * 9 - 3, EYE_Y + 39);
        ctx.stroke();
      }
    }
  }
  // Sommersprossen
  if (a.freckles) {
    const rnd = mulberry32(7);
    ctx.fillStyle = 'rgba(170, 100, 70, 0.55)';
    for (const cx of [72, 184]) {
      for (let i = 0; i < 9; i++) {
        ctx.beginPath();
        ctx.arc(cx + (rnd() - 0.5) * 34, EYE_Y + 20 + (rnd() - 0.5) * 18, 1.6 + rnd() * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(128 + (rnd() - 0.5) * 20, EYE_Y + 14 + rnd() * 8, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawBrows(ctx, a, parts.brows);
  drawEye(ctx, a, parts.eyes, EYES[0], -1);
  drawEye(ctx, a, parts.eyes, EYES[1], 1);

  // Nase (nur ein kleiner Schatten)
  ctx.fillStyle = darken(a.skinTone, 0.18);
  ctx.beginPath();
  ctx.ellipse(128, EYE_Y + 22, 4, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();

  drawMouth(ctx, a, parts.mouth);
  return c;
}
