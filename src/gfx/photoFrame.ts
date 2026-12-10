/**
 * Fotomodus: Rahmen um einen Schnappschuss der Spielwelt (Canvas, keine Bilddateien).
 * Das Foto selbst bleibt auf dem Gerät – es wird nur als PNG heruntergeladen, nirgends gespeichert oder hochgeladen.
 */
import { palette } from '../style/palette';
import { KANA_FONT } from './manga';

export type FrameStyle = 'polaroid' | 'herzchen' | 'bluemchen' | 'purikura' | 'schlicht';

export const FRAME_STYLES: ReadonlyArray<{ id: FrameStyle; label: string }> = [
  { id: 'polaroid', label: '📷 Polaroid' },
  { id: 'herzchen', label: '💗 Herzchen' },
  { id: 'bluemchen', label: '🌸 Blümchen' },
  { id: 'purikura', label: '✨ Purikura' },
  { id: 'schlicht', label: '▫️ Schlicht' },
];

export interface PhotoCaption {
  /** z. B. „Sa, 16. Mai 2026“ */
  date: string;
  /** z. B. „Testdorf · Frühling“ */
  place: string;
}

/** Ränder (px) je Stil für ein Bild der Größe w × h */
function margins(style: FrameStyle, w: number) {
  const m = Math.round(w * (style === 'schlicht' ? 0.025 : style === 'purikura' ? 0.05 : 0.04));
  return { side: m, top: m, bottom: style === 'polaroid' ? Math.round(w * 0.16) : style === 'schlicht' ? m : Math.round(w * 0.09) };
}

function heart(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.35);
  ctx.bezierCurveTo(x - s, y - s * 0.4, x - s * 0.2, y - s, x, y - s * 0.3);
  ctx.bezierCurveTo(x + s * 0.2, y - s, x + s, y - s * 0.4, x, y + s * 0.35);
  ctx.fill();
}

function flower(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, petal: string) {
  ctx.fillStyle = petal;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.75, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#f7d26a';
  ctx.beginPath();
  ctx.arc(x, y, r * 0.6, 0, Math.PI * 2);
  ctx.fill();
}

/** Vierzackiger Glitzerstern */
function sparkle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.28;
    if (i === 0) ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    else ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
}

/** Purikura-Stempel: dicke, schräge Kana mit weißem Rand – wie im japanischen Fotoautomaten mit Stift verziert */
function stamp(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color: string, angle: number, align: CanvasTextAlign) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.font = `900 ${size}px ${KANA_FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = size * 0.28;
  ctx.strokeText(text, 0, 0);
  ctx.fillStyle = color;
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

/** Das Bild mit Rahmen und Beschriftung auf ein neues Canvas malen */
export function drawFramedPhoto(img: CanvasImageSource, iw: number, ih: number, style: FrameStyle, caption: PhotoCaption): HTMLCanvasElement {
  const m = margins(style, iw);
  const canvas = document.createElement('canvas');
  canvas.width = iw + m.side * 2;
  canvas.height = ih + m.top + m.bottom;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  const bg = style === 'herzchen' ? '#ffe3ec' : style === 'bluemchen' ? '#fff6d9' : style === 'schlicht' ? '#ffffff' : '#fffdf9';
  if (style === 'purikura') {
    // Bonbonfarbener Verlauf wie im Fotoautomaten
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, '#ffc6dc');
    grad.addColorStop(0.5, '#e6d0ff');
    grad.addColorStop(1, '#c6ecff');
    ctx.fillStyle = grad;
  } else ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, m.side, m.top, iw, ih);
  ctx.strokeStyle = 'rgba(106,77,90,0.18)';
  ctx.lineWidth = Math.max(2, iw * 0.003);
  ctx.strokeRect(m.side, m.top, iw, ih);

  if (style === 'herzchen') {
    ctx.fillStyle = palette.ui.accent;
    const s = m.side * 0.55;
    const n = 14;
    for (let i = 0; i < n; i++) {
      const x = (canvas.width / (n - 1)) * i;
      heart(ctx, x, m.top / 2, s);
      heart(ctx, x, canvas.height - m.bottom + (m.bottom * 0.12), s * 0.8);
    }
  } else if (style === 'bluemchen') {
    const petals = ['#f4a3b8', '#ffffff', '#c3a8e8', '#ffcf6a'];
    const r = m.side * 0.3;
    for (let i = 0; i < 16; i++) {
      const x = (canvas.width / 15) * i;
      flower(ctx, x, m.top / 2, r, petals[i % petals.length]);
      flower(ctx, x, canvas.height - m.bottom + m.bottom * 0.1, r * 0.9, petals[(i + 2) % petals.length]);
    }
  }

  if (style === 'purikura') {
    // Glitzer im Rand, Stempel „かわいい“ (niedlich) und „ずっといっしょ“ (für immer zusammen) auf dem Bild
    const glitter = ['#ffffff', '#fff3a8', '#ffd1e6'];
    for (let i = 0; i < 46; i++) {
      const t = i / 46;
      const onTop = i % 2 === 0;
      const x = (t * 7.3 % 1) * canvas.width;
      const y = onTop ? (m.top * (0.25 + (i % 3) * 0.25)) : canvas.height - m.bottom * (0.15 + (i % 4) * 0.2);
      sparkle(ctx, x, y, m.side * (0.12 + (i % 3) * 0.07), glitter[i % glitter.length]);
    }
    for (let i = 0; i < 10; i++) {
      const left = i % 2 === 0;
      sparkle(ctx, left ? m.side / 2 : canvas.width - m.side / 2, m.top + ((i >> 1) + 0.5) * (ih / 5), m.side * 0.22, glitter[i % glitter.length]);
    }
    const sz = Math.round(iw * 0.075);
    stamp(ctx, 'かわいい', m.side + iw * 0.04, m.top + sz * 0.95, sz, '#f0607e', -0.12, 'left');
    stamp(ctx, 'ずっといっしょ♡', m.side + iw * 0.96, m.top + ih - sz * 0.9, Math.round(sz * 0.8), '#9a6ad8', 0.06, 'right');
    ctx.fillStyle = '#f0607e';
    heart(ctx, m.side + iw * 0.06 + sz * 4.4, m.top + sz * 0.6, sz * 0.35);
  }

  // Beschriftung unten
  const fs = Math.round(iw * (style === 'polaroid' ? 0.04 : 0.028));
  ctx.textAlign = 'center';
  ctx.fillStyle = palette.ui.text;
  ctx.font = `800 ${fs}px "Nunito Variable", Nunito, sans-serif`;
  const baseY = canvas.height - m.bottom + (style === 'polaroid' ? m.bottom * 0.45 : m.bottom * 0.62);
  if (style !== 'schlicht') {
    ctx.fillText(style === 'purikura' ? `りなの ちいさな せかい · ${caption.place}` : `Linas kleine Welt · ${caption.place}`, canvas.width / 2, baseY);
    ctx.fillStyle = palette.ui.textSoft;
    ctx.font = `700 ${Math.round(fs * 0.8)}px "Nunito Variable", Nunito, sans-serif`;
    ctx.fillText(caption.date, canvas.width / 2, baseY + fs * 1.1);
  }
  return canvas;
}

export function photoFileName(date: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `linas-kleine-welt-${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}-${p(date.getHours())}${p(date.getMinutes())}.png`;
}
