/**
 * Manga-Zeichen und Lautmalerei als Canvas (für Sprites über den Figuren und das Manga-Panel):
 * Ärgerader, Schweißtropfen, ! und ?, Herz, Funkeln, Gedankenwolke, Blütenblatt – und Kana-Schriftzüge
 * mit dickem Rand wie im Manga.
 */
import { LAUTE, type LautId } from '../data/japanisch';
import type { MangaMark } from '../data/manga';
import { darken } from '../style/palette';

/** Schrift für Kana: abgerundet, wo es sie gibt (Mac: Hiragino Maru, Windows: Yu Gothic / Meiryo) */
export const KANA_FONT = '"Hiragino Maru Gothic ProN", "Hiragino Sans", "Yu Gothic UI", "Yu Gothic", "Meiryo", "Noto Sans CJK JP", "Noto Sans JP", sans-serif';

const RED = '#e8455a';
const WHITE = '#ffffff';

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d') as CanvasRenderingContext2D;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  return [c, ctx];
}

/** Pfad einmal dick weiß, dann farbig nachziehen (Manga-Look, auf jedem Hintergrund lesbar) */
function outlined(ctx: CanvasRenderingContext2D, path: () => void, color: string, width: number) {
  ctx.strokeStyle = WHITE;
  ctx.lineWidth = width + 10;
  path();
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  path();
  ctx.stroke();
}

function heartPath(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.9);
  ctx.bezierCurveTo(cx - s * 1.3, cy + s * 0.1, cx - s * 0.9, cy - s * 0.95, cx, cy - s * 0.35);
  ctx.bezierCurveTo(cx + s * 0.9, cy - s * 0.95, cx + s * 1.3, cy + s * 0.1, cx, cy + s * 0.9);
  ctx.closePath();
}

function star4(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.closePath();
}

/** Ein Manga-Zeichen (128×128) */
export function drawMark(mark: MangaMark): HTMLCanvasElement {
  const [c, ctx] = canvas(128, 128);
  switch (mark) {
    case 'ader':
      // vier gebogene Ecken, die zur Mitte zeigen
      for (let q = 0; q < 4; q++) {
        ctx.save();
        ctx.translate(64, 64);
        ctx.rotate((q * Math.PI) / 2);
        outlined(
          ctx,
          () => {
            ctx.beginPath();
            ctx.moveTo(11, 46);
            ctx.quadraticCurveTo(11, 11, 46, 11);
          },
          RED,
          10,
        );
        ctx.restore();
      }
      break;
    case 'tropfen': {
      const path = () => {
        ctx.beginPath();
        ctx.moveTo(64, 12);
        ctx.bezierCurveTo(78, 40, 100, 62, 100, 82);
        ctx.arc(64, 82, 36, 0, Math.PI);
        ctx.bezierCurveTo(28, 62, 50, 40, 64, 12);
        ctx.closePath();
      };
      ctx.fillStyle = WHITE;
      ctx.strokeStyle = WHITE;
      ctx.lineWidth = 14;
      path();
      ctx.stroke();
      ctx.fillStyle = '#9fd8f2';
      path();
      ctx.fill();
      ctx.strokeStyle = '#3f8cc0';
      ctx.lineWidth = 5;
      path();
      ctx.stroke();
      ctx.fillStyle = WHITE;
      ctx.beginPath();
      ctx.ellipse(52, 80, 7, 13, -0.3, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'ausruf':
    case 'frage': {
      ctx.font = `900 112px Nunito, ${KANA_FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const t = mark === 'ausruf' ? '!' : '?';
      ctx.lineWidth = 16;
      ctx.strokeStyle = WHITE;
      ctx.strokeText(t, 64, 68);
      ctx.lineWidth = 6;
      ctx.strokeStyle = darken(mark === 'ausruf' ? RED : '#5a8fd0', 0.25);
      ctx.strokeText(t, 64, 68);
      ctx.fillStyle = mark === 'ausruf' ? RED : '#5a8fd0';
      ctx.fillText(t, 64, 68);
      break;
    }
    case 'herz':
      ctx.lineWidth = 14;
      ctx.strokeStyle = WHITE;
      heartPath(ctx, 64, 66, 44);
      ctx.stroke();
      ctx.fillStyle = '#f06a8a';
      heartPath(ctx, 64, 66, 44);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.ellipse(44, 50, 9, 6, -0.6, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'funkeln':
      for (const [x, y, r] of [
        [58, 60, 40],
        [100, 30, 20],
        [96, 100, 15],
      ] as const) {
        ctx.lineWidth = 10;
        ctx.strokeStyle = WHITE;
        star4(ctx, x, y, r);
        ctx.stroke();
        ctx.fillStyle = '#ffd24a';
        star4(ctx, x, y, r);
        ctx.fill();
      }
      break;
    case 'gedanken': {
      const blobs: ReadonlyArray<readonly [number, number, number]> = [
        [40, 56, 26],
        [66, 44, 30],
        [92, 58, 24],
        [64, 70, 28],
      ];
      ctx.fillStyle = WHITE;
      ctx.strokeStyle = '#8a7a86';
      ctx.lineWidth = 5;
      for (const [x, y, r] of blobs) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (const [x, y, r] of blobs) {
        ctx.beginPath();
        ctx.arc(x, y, r - 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const [x, y, r] of [
        [30, 104, 8],
        [18, 120, 5],
      ] as const) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#5a4a56';
      for (const x of [48, 66, 84]) {
        ctx.beginPath();
        ctx.arc(x, 60, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'blueten':
      drawPetal(ctx);
      break;
  }
  return c;
}

/** Ein Kirschblütenblatt (mit Kerbe) – mehrere davon schweben bei romantischen Momenten */
function drawPetal(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.translate(64, 64);
  ctx.beginPath();
  ctx.moveTo(0, 44);
  ctx.bezierCurveTo(-40, 20, -34, -30, -10, -40);
  ctx.lineTo(0, -28);
  ctx.lineTo(10, -40);
  ctx.bezierCurveTo(34, -30, 40, 20, 0, 44);
  ctx.closePath();
  ctx.fillStyle = '#f9c3d3';
  ctx.fill();
  ctx.strokeStyle = '#f29ab4';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 30);
  ctx.lineTo(0, -12);
  ctx.stroke();
  ctx.restore();
}

/** Breite : Höhe eines Lautmalerei-Schriftzugs */
export const LAUT_ASPECT = 3.2;

/** Lautmalerei als Manga-Schriftzug (512×160): schräg, dicker dunkler Rand, weißer Rand, Farbe */
export function drawLaut(id: LautId): HTMLCanvasElement {
  const word = LAUTE[id];
  const [c, ctx] = canvas(512, 160);
  ctx.font = `900 100px ${KANA_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // zu lange Wörter etwas schmaler setzen, damit nichts abgeschnitten wird
  const w = ctx.measureText(word.kana).width;
  const squeeze = Math.min(1, 440 / Math.max(1, w));
  ctx.translate(256, 84);
  ctx.transform(squeeze, 0, -0.18, 1, 0, 0);
  ctx.lineWidth = 22;
  ctx.strokeStyle = darken(word.color, 0.45);
  ctx.strokeText(word.kana, 0, 0);
  ctx.lineWidth = 12;
  ctx.strokeStyle = WHITE;
  ctx.strokeText(word.kana, 0, 0);
  ctx.fillStyle = word.color;
  ctx.fillText(word.kana, 0, 0);
  return c;
}
