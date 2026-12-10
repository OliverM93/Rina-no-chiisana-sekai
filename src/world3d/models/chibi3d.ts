/**
 * 3D-Chibi-Figuren: großer runder Kopf, kleiner Körper, weiche Formen.
 *
 * Jede Figur entsteht vollständig aus `Appearance` (Frisur, Farben, Größe,
 * Statur, Bart, Brille, Augenfarbe, Sommersprossen, Lächeln …). Das Gesicht
 * ist eine gezeichnete Textur (mit Blinzel-Variante).
 * Ursprung = zwischen den Füßen, Blickrichtung = +Z.
 */
import type { IdleAct } from '../../data/idle';
import * as THREE from 'three';
import { outfitFor, shoesFor, type Appearance } from '../../core/appearance';
import type { Season } from '../../core/time';
import { mulberry32 } from '../../core/rng';
import { darken, lighten, mixHex } from '../../style/palette';
import { mesh, toon, toonUnique } from '../materials';
import { drawPrint } from '../../gfx/prints';
import { BAND_NAMES, PRINTED, type PrintKind } from '../../data/wardrobe';

const sphere = new THREE.SphereGeometry(1, 20, 16);
const sphereLow = new THREE.SphereGeometry(1, 12, 9);
const cylinder = new THREE.CylinderGeometry(1, 1, 1, 16);
const capsule = new THREE.CapsuleGeometry(1, 1, 4, 10);
const cone = new THREE.ConeGeometry(1, 1, 7);
const box = new THREE.BoxGeometry(1, 1, 1);
/** weites Hosenbein (unten breiter) */
const flare = new THREE.CylinderGeometry(0.72, 1, 1, 14);

const FRONT = Math.PI / 2;

// ---------------------------------------------------------------------------
// Gesicht (Textur auf einem Kugelausschnitt vor dem Kopf)
// ---------------------------------------------------------------------------

const FACE_PHI = 1.9;
const FACE_THETA_START = 0.95;
const FACE_THETA = 1.25;

function drawFace(a: Appearance, blink: boolean): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d') as CanvasRenderingContext2D;
  ctx.scale(2, 2);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const eyeY = 80;
  const eyes = [94, 162];
  const browColor = darken(a.hairStyle === 'kurzgeschoren' ? a.beardColor || a.hairColor : a.hairColor, 0.15);

  // Wangen
  if (a.blush) {
    ctx.fillStyle = 'rgba(255, 130, 150, 0.42)';
    for (const x of [64, 192]) {
      ctx.beginPath();
      ctx.ellipse(x, eyeY + 32, 19, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Sommersprossen
  if (a.freckles) {
    const rnd = mulberry32(7);
    ctx.fillStyle = 'rgba(170, 100, 70, 0.55)';
    for (const cx of [72, 184]) {
      for (let i = 0; i < 9; i++) {
        ctx.beginPath();
        ctx.arc(cx + (rnd() - 0.5) * 34, eyeY + 20 + (rnd() - 0.5) * 18, 1.6 + rnd() * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(128 + (rnd() - 0.5) * 20, eyeY + 14 + rnd() * 8, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Augenbrauen (weich geschwungen)
  ctx.strokeStyle = browColor;
  ctx.lineWidth = a.beard !== 'keiner' || a.height > 1.1 ? 5.5 : 4.2;
  for (const x of eyes) {
    ctx.beginPath();
    ctx.moveTo(x - 15, eyeY - 26);
    ctx.quadraticCurveTo(x, eyeY - 35, x + 15, eyeY - 27);
    ctx.stroke();
  }

  // Augen
  for (const x of eyes) {
    if (blink) {
      ctx.strokeStyle = '#3d2d33';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x - 14, eyeY);
      ctx.quadraticCurveTo(x, eyeY + 10, x + 14, eyeY);
      ctx.stroke();
      continue;
    }
    // Augenweiß angedeutet, Iris in Augenfarbe, Pupille, Glanzlichter
    ctx.fillStyle = '#3d2d33';
    ctx.beginPath();
    ctx.ellipse(x, eyeY, 13.5, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = a.eyeColor;
    ctx.beginPath();
    ctx.ellipse(x, eyeY + 3, 10, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = darken(a.eyeColor, 0.55);
    ctx.beginPath();
    ctx.ellipse(x, eyeY + 4, 5.5, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x - 5, eyeY - 6, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 5, eyeY + 8, 2.2, 0, Math.PI * 2);
    ctx.fill();
    // obere Lidlinie (mit kleinem Wimpernschwung)
    ctx.strokeStyle = '#3d2d33';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, eyeY + 2, 16, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }

  // Nase (nur ein kleiner Schatten)
  ctx.fillStyle = darken(a.skinTone, 0.18);
  ctx.beginPath();
  ctx.ellipse(128, eyeY + 22, 4, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Mund
  // Mit Bart sitzt der Mund in der Lücke zwischen Schnurrbart und Bart
  const my = a.beard === 'voll' || a.beard === 'kurz' || a.beard === 'stoppel' ? eyeY + 43 : eyeY + 40;
  const lip = darken(a.skinTone, 0.55);
  if (a.smile === 'laecheln') {
    ctx.strokeStyle = lip;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(115, my);
    ctx.quadraticCurveTo(128, my + 10, 141, my);
    ctx.stroke();
  } else {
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
  return c;
}

/** Gesicht mit derselben Toon-Beleuchtung wie der Kopf (kein heller „Fleck“) */
function faceMaterial(map: THREE.Texture): THREE.MeshToonMaterial {
  const base = toon('#ffffff');
  return new THREE.MeshToonMaterial({ map, transparent: true, depthWrite: false, gradientMap: base.gradientMap, polygonOffset: true, polygonOffsetFactor: -1 });
}

function faceTexture(a: Appearance, blink: boolean): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(drawFace(a, blink));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Streifenstoff für Hemden */
function stripeTexture(base: string, stripe: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d') as CanvasRenderingContext2D;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 64, 64);
  ctx.fillStyle = stripe;
  for (let x = 0; x < 64; x += 8) ctx.fillRect(x, 0, 2, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4, 1);
  return t;
}

// ---------------------------------------------------------------------------
// Bausteine
// ---------------------------------------------------------------------------

function part(geo: THREE.BufferGeometry, color: string | THREE.Material, sx: number, sy: number, sz: number, x = 0, y = 0, z = 0): THREE.Mesh {
  const m = mesh(geo, typeof color === 'string' ? toon(color) : color);
  m.scale.set(sx, sy, sz);
  m.position.set(x, y, z);
  return m;
}

/** Kugelausschnitt (für Haarkappen, Bart …) */
function shell(r: number, color: string, phiStart: number, phiLength: number, thetaStart: number, thetaLength: number): THREE.Mesh {
  const g = new THREE.SphereGeometry(r, 28, 18, phiStart, phiLength, thetaStart, thetaLength);
  return mesh(g, toon(color, { side: THREE.DoubleSide }));
}

/**
 * Bart als ein Stück Kugelschale: unten bis unters Kinn (`thetaEnd`), oben in der Mitte knapp unter der
 * Unterlippe (`midTop`) und zu den Seiten sanft bis zu den Koteletten hoch (`sideTop`). Winkel wie bei
 * `THREE.SphereGeometry` (theta von oben gemessen, Gesicht bei phi = FRONT).
 */
function beardShell(r: number, color: string, midTop: number, sideTop: number, thetaEnd: number): THREE.Mesh {
  const W = 36;
  const H = 14;
  const spread = 1.18;
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= W; i++) {
    const d = -spread + (i / W) * spread * 2;
    // weicher Übergang: Mitte (um den Mund) tief, ab ~0.8 rad seitlich hoch
    const t = Math.min(1, Math.max(0, (Math.abs(d) - 0.28) / 0.55));
    const top = midTop + (sideTop - midTop) * t * t * (3 - 2 * t);
    const phi = FRONT + d;
    for (let j = 0; j <= H; j++) {
      const theta = top + (j / H) * (thetaEnd - top);
      pos.push(-r * Math.cos(phi) * Math.sin(theta), r * Math.cos(theta), r * Math.sin(phi) * Math.sin(theta));
    }
  }
  for (let i = 0; i < W; i++) {
    for (let j = 0; j < H; j++) {
      const a = i * (H + 1) + j;
      const b = (i + 1) * (H + 1) + j;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return mesh(g, toon(color, { side: THREE.DoubleSide }));
}

/** Wie stark das Kinn bei der Gesichtsform „oval“ schmaler wird */
const CHIN_TAPER = 0.36;

/**
 * Macht die untere Kopfhälfte schmaler (sanft zum Kinn hin), damit das Gesicht
 * nicht so pausbäckig wirkt. `r` = Radius der Geometrie. Verändert `geo` direkt.
 */
function taperChin<G extends THREE.BufferGeometry>(geo: G, r: number, amount = CHIN_TAPER): G {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / r;
    if (y >= 0.1) continue;
    const t = Math.min(1, (0.1 - y) / 1.1);
    const k = t * t * (3 - 2 * t);
    pos.setX(i, pos.getX(i) * (1 - amount * k));
    pos.setZ(i, pos.getZ(i) * (1 - amount * 0.35 * k));
    pos.setY(i, pos.getY(i) * (1 - amount * 0.5 * k));
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/** stabiler Tages-Hash (für wechselnde Bandshirts) */
function hashDay(day: string): number {
  let h = 2166136261;
  for (const ch of day) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

/**
 * Brust-Aufdruck: ein Streifen eines Kegelmantels knapp über dem Oberteil.
 * `band` = Höhenbereich als Anteil der Oberteil-Höhe (-0.5 … 0.5), `arc` = Breite im Bogenmaß.
 */
function printDecal(tex: THREE.Texture, taper: number, sx: number, sy: number, sz: number, y: number, band: [number, number], arc: number): THREE.Mesh {
  const r = (f: number) => ((1 + taper) / 2 - (1 - taper) * f) * 1.018;
  const [f0, f1] = band;
  const geo = new THREE.CylinderGeometry(r(f1), r(f0), f1 - f0, 18, 1, true, -arc / 2, arc);
  const mat = toonUnique('#ffffff');
  mat.map = tex;
  mat.transparent = true;
  mat.alphaTest = 0.35;
  const m = new THREE.Mesh(geo, mat);
  m.scale.set(sx, sy, sz);
  m.position.y = y + ((f0 + f1) / 2) * sy;
  m.receiveShadow = true;
  return m;
}

const sphereOval = taperChin(new THREE.SphereGeometry(1, 24, 18), 1);

/** Punkt auf einer Kugel: theta von oben (0) nach unten (π), phi = π/2 ist vorne (+Z) */
function onSphere(r: number, theta: number, phi: number): THREE.Vector3 {
  return new THREE.Vector3(-r * Math.cos(phi) * Math.sin(theta), r * Math.cos(theta), r * Math.sin(phi) * Math.sin(theta));
}

/** Winkelabstand zur Vorderseite */
function fromFront(phi: number): number {
  return Math.abs(Math.atan2(Math.sin(phi - FRONT), Math.cos(phi - FRONT)));
}

// ---------------------------------------------------------------------------
// Haare
// ---------------------------------------------------------------------------

function addHair(head: THREE.Group, a: Appearance, R: number) {
  const col = a.hairColor;
  const shades = [col, lighten(col, 0.1), darken(col, 0.1)];
  const rnd = mulberry32(42);
  const openFace = 0.85;

  const backCap = (thetaLen: number, rr = 1.06, color = col, open = openFace) =>
    head.add(shell(R * rr, color, FRONT + open, Math.PI * 2 - open * 2, 0, thetaLen));
  const topCap = (thetaLen: number, rr = 1.07, color = col) => head.add(shell(R * rr, color, 0, Math.PI * 2, 0, thetaLen));
  const blob = (p: THREE.Vector3, r: number, color: string) => {
    const m = part(sphereLow, color, r, r, r, p.x, p.y, p.z);
    head.add(m);
  };

  switch (a.hairStyle) {
    case 'locken': {
      // Volle Lockenmähne mit Mittelscheitel, Stirn frei, Locken bis über die Schultern.
      const under = darken(col, 0.12);
      topCap(1.0, 1.04, under);
      backCap(2.25, 1.03, under, 0.95);
      // Haarvolumen hinten bis unter die Schultern (Grundform unter den Locken)
      const vol = mesh(new THREE.CylinderGeometry(R * 1.05, R * 1.2, R * 1.15, 22, 1, true, 1.05, Math.PI * 2 - 2.1), toon(under, { side: THREE.DoubleSide }));
      vol.position.y = -R * 0.95;
      head.add(vol);
      // viele kleine, sich überlappende Locken – wirkt weich statt „traubig“
      for (let theta = 0.18; theta < 2.2; theta += 0.17) {
        const ring = Math.max(6, Math.round(Math.sin(theta) * 34));
        for (let i = 0; i < ring; i++) {
          const phi = (i / ring) * Math.PI * 2 + (theta * 3.1) + rnd() * 0.08;
          const df = fromFront(phi);
          if (theta > 0.85 && df < openFace) continue; // Gesicht frei
          if (theta < 0.62 && df < 0.12) continue; // Mittelscheitel
          const p = onSphere(R * (1.04 + rnd() * 0.04), theta, phi);
          blob(p, R * (0.17 + rnd() * 0.06), shades[Math.floor(rnd() * 3)]);
        }
      }
      // fallende Locken (Ringellocken) hinten und seitlich
      for (let k = 0; k < 22; k++) {
        const phi = FRONT + 1.05 + (k / 21) * (Math.PI * 2 - 2.1);
        const side = fromFront(phi) < 1.4;
        const len = side ? 5 : 6;
        for (let j = 0; j < len; j++) {
          const r = R * (1.1 + j * 0.03);
          const p = new THREE.Vector3(-Math.cos(phi) * r * 0.98, -R * (0.35 + j * 0.27), Math.sin(phi) * r * 0.98);
          p.x += Math.sin(j * 2.3 + k) * R * 0.05;
          blob(p, R * (0.2 - j * 0.018), shades[(k + j) % 3]);
        }
      }
      // Gesicht umrahmende Locken an den Schläfen
      for (const s of [-1, 1]) {
        for (let j = 0; j < 4; j++) {
          const phi = FRONT + s * (openFace + 0.08);
          const p = onSphere(R * 1.06, 1.25 + j * 0.22, phi);
          p.y -= j * R * 0.08;
          blob(p, R * (0.19 - j * 0.015), shades[j % 3]);
        }
      }
      break;
    }
    case 'schulterlang': {
      topCap(1.0, 1.08);
      backCap(2.25, 1.07);
      // seitlich gescheitelter Pony, weich nach hinten fallend
      head.add(shell(R * 1.09, col, FRONT - 1.0, 1.55, 0.5, 0.45));
      // Haare fallen bis in den Nacken/auf die Schultern, Spitzen nach außen
      const fall = mesh(new THREE.CylinderGeometry(R * 1.02, R * 1.12, R * 0.6, 22, 1, true, openFace + 0.2, Math.PI * 2 - (openFace + 0.2) * 2), toon(col, { side: THREE.DoubleSide }));
      fall.position.y = -R * 0.68;
      head.add(fall);
      break;
    }
    case 'glatt': {
      // glatte Haare mit Mittelscheitel, hinter die Ohren gestrichen, enden etwa auf Kinn-/Nackenhöhe
      topCap(1.0, 1.07);
      backCap(2.3, 1.065);
      // zwei Haarhälften vom Mittelscheitel aus, rahmen die Stirn ein
      for (const s of [-1, 1]) {
        const half = shell(R * 1.085, col, s > 0 ? FRONT + 0.06 : FRONT - 1.36, 1.3, 0.12, 0.85);
        head.add(half);
      }
      // glatter Fall hinten (Ohren bleiben frei)
      const open = 1.75;
      const fall = mesh(new THREE.CylinderGeometry(R * 1.03, R * 1.1, R * 0.55, 24, 1, true, open, Math.PI * 2 - open * 2), toon(col, { side: THREE.DoubleSide }));
      fall.position.y = -R * 0.6;
      head.add(fall);
      // Strähnen hinter den Ohren, enden am Hals
      for (const s of [-1, 1]) {
        const strand = part(capsule, col, R * 0.2, R * 0.24, R * 0.24, s * R * 0.88, -R * 0.56, -R * 0.42);
        strand.rotation.z = s * 0.12;
        head.add(strand);
      }
      break;
    }
    case 'bob': {
      topCap(1.0, 1.07);
      backCap(2.05, 1.07);
      // Seitenscheitel: schräger Pony, der die Stirn leicht freigibt
      head.add(shell(R * 1.085, col, FRONT - 1.05, 1.45, 0.45, 0.55));
      const fall = mesh(new THREE.CylinderGeometry(R * 1.04, R * 1.1, R * 0.38, 22, 1, true, openFace + 0.15, Math.PI * 2 - (openFace + 0.15) * 2), toon(col, { side: THREE.DoubleSide }));
      fall.position.y = -R * 0.55;
      head.add(fall);
      break;
    }
    case 'kurzgeschoren': {
      // sehr kurz – die Haarfarbe schimmert nur leicht durch
      const buzz = mixHex(a.skinTone, col, 0.6);
      topCap(0.95, 1.012, buzz);
      backCap(1.7, 1.01, buzz, 1.05);
      break;
    }
    case 'fade': {
      // Fade: Seiten und Nacken ganz kurz (nach unten immer hautnäher), oben etwas längeres, glattes Deckhaar (ohne Tolle).
      // Breitere (kräftigere) Köpfe brauchen etwas größere Kappen, sonst sticht die Haut durch.
      const w = 1 + (a.build - 1) * 0.35;
      const k = Math.max(1, w);
      const buzz = mixHex(a.skinTone, col, 0.55);
      const graded = mixHex(a.skinTone, col, 0.8);
      backCap(1.9, 1.012 * k + 0.012, buzz, 0.95);
      backCap(1.5, 1.03 * k + 0.02, graded, 0.95);
      topCap(1.02, 1.085 * k);
      head.add(shell(R * 1.1 * k, col, FRONT - 0.95, 1.9, 0.3, 0.5)); // kurzer, glatter Pony
      break;
    }
    case 'kurzhaar': {
      // Kurzer Herrenschnitt (Fade): Seiten & Nacken nur ein Hauch (Haut schimmert durch),
      // oben kurzes, glattes Deckhaar (ohne Tolle) – nichts hängt an den Wangen.
      const k = Math.max(1, 1 + (a.build - 1) * 0.35);
      backCap(1.72, 1.008 * k + 0.008, mixHex(a.skinTone, col, 0.35), 1.05);
      backCap(1.12, 1.025 * k + 0.012, mixHex(a.skinTone, col, 0.7), 1.0);
      topCap(0.8, 1.06 * k);
      break;
    }
    case 'zerzaust': {
      // Breitere (kräftigere) Köpfe brauchen etwas größere Kappen, sonst sticht die Haut zackig durch
      const k = Math.max(1, 1 + (a.build - 1) * 0.35);
      topCap(1.1, 1.06 * k);
      // volles Seitenhaar wie früher; das Ohr schaut als kleines Oval aus dem Haar (wie bei den anderen)
      const hairR = 1.05 * k + 0.01;
      backCap(1.85, hairR);
      for (const sd of [-1, 1]) head.add(part(sphere, a.skinTone, R * 0.17, R * 0.21, R * 0.12, sd * R * hairR * 0.97, -R * 0.05, 0));
      head.add(shell(R * 1.07 * k, col, FRONT - 1.0, 2.0, 0.42, 0.4));
      // abstehende, wuschelige Strähnen / Fransen (nicht direkt am Ohr)
      // unter einer Mütze bleiben nur die Strähnen an den Seiten (die schauen keck darunter hervor)
      const covered = a.hat && a.hat !== 'ohrenschuetzer' ? 0.95 : 0;
      for (let i = 0; i < 40; i++) {
        const theta = 0.15 + rnd() * 1.0;
        const phi = rnd() * Math.PI * 2;
        if (theta < covered) continue;
        if (theta > 0.8 && fromFront(phi) < openFace) continue;
        if (theta > 0.85 && fromFront(phi) > 1.3 && fromFront(phi) < 1.85) continue;
        const p = onSphere(R * 1.05 * k, theta, phi);
        const tuft = part(cone, shades[i % 3], R * 0.16, R * (0.2 + rnd() * 0.12), R * 0.16, p.x, p.y, p.z);
        const n = p.clone().normalize();
        tuft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n.add(new THREE.Vector3((rnd() - 0.5) * 1.4, -0.1, (rnd() - 0.5) * 1.4)).normalize());
        head.add(tuft);
      }
      break;
    }
    case 'zopf':
    case 'dutt':
    case 'kurz':
    case 'wuschel': {
      topCap(a.hairStyle === 'kurz' ? 1.05 : 1.15, 1.05);
      backCap(a.hairStyle === 'kurz' ? 1.75 : 1.95, 1.04);
      head.add(shell(R * 1.065, col, FRONT - 1.0, 1.7, 0.48, 0.42));
      if (a.hairStyle === 'zopf') {
        for (let j = 0; j < 4; j++) blob(new THREE.Vector3(0, R * (0.35 - j * 0.32), -R * (1.1 + j * 0.06)), R * (0.3 - j * 0.04), col);
      }
      if (a.hairStyle === 'dutt') blob(new THREE.Vector3(0, R * 0.95, -R * 0.35), R * 0.42, col);
      if (a.hairStyle === 'wuschel') {
        for (let i = 0; i < 14; i++) blob(onSphere(R * 1.05, 0.35 + (i % 3) * 0.3, (i / 14) * Math.PI * 2 + 0.3), R * 0.26, shades[i % 2]);
      }
      break;
    }
  }
}

// ---------------------------------------------------------------------------
// Figur
// ---------------------------------------------------------------------------

export interface ChibiPose {
  step: number;
  moving: boolean;
  running: boolean;
  sitting: boolean;
  blink: boolean;
  t: number;
  /** Rechten Arm nach vorn halten (Winkel), z. B. beim Angeln */
  armForward?: number;
  /** Freudensprung: Fortschritt 0..1 */
  cheer?: number;
  /** Winken: Fortschritt 0..1 */
  wave?: number;
  /** Sekunden, die die Figur schon still steht (schaut sich dann ab und zu um) */
  idle?: number;
  /** Küsschen: Fortschritt 0..1 (vorbeugen, Kopf neigen) */
  kiss?: number;
  /** beim Küsschen auf die Zehenspitzen */
  tiptoe?: boolean;
  /** Tätigkeit im Sitzen: am Rechner tippen bzw. auf der Hantelbank stemmen (Oli) */
  work?: 'tippen' | 'stemmen';
  /** Leerlauf-Animation (Strecken, Gähnen, Summen …), Fortschritt 0..1 */
  act?: { id: IdleAct; k: number };
  /** Kniebeuge (Training mit Thalia): 0 = stehen, 1 = ganz unten */
  squat?: number;
}

/** Weiche Hüllkurve: einblenden, halten, ausblenden */
function envelope(k: number, inEnd = 0.25, outStart = 0.75): number {
  if (k < inEnd) return Math.sin((k / inEnd) * Math.PI / 2);
  if (k > outStart) return Math.sin(((1 - k) / (1 - outStart)) * Math.PI / 2);
  return 1;
}

/** Hat die Figur bei dieser Leerlauf-Animation gerade die Augen zu? */
export function actClosesEyes(id: IdleAct, k: number): boolean {
  if (id === 'strecken') return k > 0.35 && k < 0.7;
  if (id === 'gaehnen') return k > 0.25 && k < 0.75;
  if (id === 'summen') return k > 0.15 && k < 0.85;
  return false;
}

export class Chibi3D {
  readonly root = new THREE.Group();
  private body = new THREE.Group();
  private head = new THREE.Group();
  private face!: THREE.Mesh;
  private faceOpen!: THREE.Texture;
  private faceBlink!: THREE.Texture;
  private extraTextures: THREE.Texture[] = [];
  private extraMaterials: THREE.Material[] = [];
  private legs: THREE.Group[] = [];
  private arms: THREE.Group[] = [];
  private hipY = 0;
  private handY = 0;
  private held: THREE.Object3D | null = null;

  /** Jahreszeit bestimmt bei `shoes: 'saison'` die Schuhe; `day` (JJJJ-MM-TT) wählt wechselnde Kleidung. */
  constructor(
    appearance: Appearance,
    private readonly season: Season = 'sommer',
    private readonly day = '',
  ) {
    this.root.add(this.body);
    this.build(appearance);
  }

  setAppearance(a: Appearance) {
    const held = this.held;
    this.hold(null);
    this.body.clear();
    this.head = new THREE.Group();
    this.legs = [];
    this.arms = [];
    this.disposeTextures();
    this.build(a);
    this.hold(held);
  }

  /** Etwas in die (rechte) Hand nehmen – null = Hand leer */
  hold(obj: THREE.Object3D | null) {
    this.held?.removeFromParent();
    this.held = obj;
    if (obj) {
      obj.position.set(0, this.handY, 0.01);
      this.arms[0].add(obj);
    }
  }

  private disposeTextures() {
    this.faceOpen?.dispose();
    this.faceBlink?.dispose();
    for (const t of this.extraTextures) t.dispose();
    this.extraTextures = [];
    for (const m of this.extraMaterials) m.dispose();
    this.extraMaterials = [];
  }

  /** Strickmaterial mit Rippen (für Mützen) – Textur & Material werden beim Umziehen wieder freigegeben */
  private knit(base: string, rib: string, repeat: number, side: THREE.Side = THREE.FrontSide): THREE.Material {
    const tex = stripeTexture(base, rib);
    tex.repeat.set(repeat, 1);
    this.extraTextures.push(tex);
    const mat = toonUnique('#ffffff', { side });
    mat.map = tex;
    this.extraMaterials.push(mat);
    return mat;
  }

  /**
   * Wintermütze auf den Kopf (Kopfmitte = Ursprung). Etwas größer als jede Frisur, damit keine Haare durchstechen;
   * kräftige Figuren haben breitere Köpfe → die Mütze wächst mit.
   */
  private addHat(a: Appearance, R: number) {
    const head = this.head;
    const k = R * Math.max(1, 1 + (a.build - 1) * 0.35);
    const color = a.hatColor ?? '#3a3a44';
    const accent = a.hatAccent ?? darken(color, 0.12);
    switch (a.hat) {
      case 'muetze':
      case 'bommel': {
        // Strickmütze: gerippte Kuppel (die Rippen laufen oben zusammen) und ein dicker Umschlag
        const dome = mesh(new THREE.SphereGeometry(k * 1.14, 28, 14, 0, Math.PI * 2, 0, 1.28), this.knit(color, darken(color, 0.1), 14, THREE.DoubleSide));
        dome.scale.y = 1.1;
        head.add(dome);
        const cuff = mesh(new THREE.CylinderGeometry(k * 1.1, k * 1.16, k * 0.26, 28, 1, true), this.knit(color, accent, 18, THREE.DoubleSide));
        cuff.position.y = k * 0.4;
        head.add(cuff);
        const roll = mesh(new THREE.TorusGeometry(k * 1.1, k * 0.035, 6, 28), toon(color));
        roll.rotation.x = Math.PI / 2;
        roll.position.y = k * 0.53;
        head.add(roll);
        if (a.hat === 'bommel') {
          // flauschiger Bommel aus ein paar Kugeln
          const top = k * 1.14 * 1.1;
          head.add(part(sphereLow, accent, k * 0.24, k * 0.22, k * 0.24, 0, top + k * 0.12, 0));
          const rnd = mulberry32(7);
          for (let i = 0; i < 7; i++) {
            const ang = (i / 7) * Math.PI * 2;
            head.add(part(sphereLow, lighten(accent, 0.04 * (i % 2)), k * 0.11, k * 0.1, k * 0.11, Math.cos(ang) * k * 0.17, top + k * (0.08 + rnd() * 0.12), Math.sin(ang) * k * 0.17));
          }
        }
        break;
      }
      case 'schiebermuetze': {
        // Schiebermütze: flache, nach vorn gezogene Kappe mit kurzem Schirm
        const cap = new THREE.Group();
        cap.position.set(0, k * 0.55, k * 0.05);
        cap.rotation.x = 0.1;
        const crown = mesh(new THREE.SphereGeometry(k * 1.07, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon(color, { side: THREE.DoubleSide }));
        crown.scale.set(1, 0.6, 1.08);
        cap.add(crown);
        // Naht in der Mitte (von vorn nach hinten)
        const seam = mesh(new THREE.TorusGeometry(k * 1.07, k * 0.012, 4, 24, Math.PI), toon(accent));
        seam.rotation.y = Math.PI / 2;
        seam.scale.set(1.08, 0.6, 1);
        cap.add(seam);
        // Schirm: flacher Halbkreis vorne, leicht nach unten
        const brim = mesh(new THREE.CylinderGeometry(k * 0.62, k * 0.62, k * 0.05, 20, 1, false, -Math.PI / 2, Math.PI), toon(accent));
        brim.scale.set(1.25, 1, 0.62);
        brim.position.set(0, -k * 0.02, k * 1.0);
        brim.rotation.x = 0.18;
        cap.add(brim);
        head.add(cap);
        break;
      }
      case 'baske': {
        // Baskenmütze: flacher „Pfannkuchen“, keck zur Seite geschoben, oben ein kleiner Stummel
        const beret = new THREE.Group();
        beret.position.set(-k * 0.1, k * 0.84, -k * 0.04);
        beret.rotation.set(-0.06, 0, 0.22);
        beret.add(part(sphere, color, k * 1.24, k * 0.3, k * 1.2));
        const band = mesh(new THREE.TorusGeometry(k * 0.86, k * 0.04, 6, 24), toon(darken(color, 0.1)));
        band.rotation.x = Math.PI / 2;
        band.position.y = -k * 0.2;
        beret.add(band);
        beret.add(part(cylinder, color, k * 0.035, k * 0.12, k * 0.035, 0, k * 0.33, 0));
        head.add(beret);
        break;
      }
      case 'ohrenschuetzer': {
        // Ohrenschützer: schmaler Bügel über den Kopf, dicke flauschige Fellpolster über den Ohren
        const bandR = k * 1.15;
        const band = mesh(new THREE.TorusGeometry(bandR, k * 0.03, 6, 24, Math.PI), toon(color));
        band.position.z = -k * 0.06;
        head.add(band);
        const rnd = mulberry32(11);
        for (const sd of [-1, 1]) {
          const x = sd * k * 1.12;
          head.add(part(sphere, accent, k * 0.2, k * 0.3, k * 0.3, x, -k * 0.06, -k * 0.04));
          // Fell: viele kleine Kugeln rundherum
          for (let i = 0; i < 10; i++) {
            const ang = (i / 10) * Math.PI * 2;
            const r = k * (0.24 + rnd() * 0.04);
            head.add(part(sphereLow, lighten(accent, 0.03 * (i % 3)), k * 0.11, k * 0.11, k * 0.11, x + sd * k * 0.05, -k * 0.06 + Math.sin(ang) * r, -k * 0.04 + Math.cos(ang) * r));
          }
        }
        break;
      }
    }
  }

  private build(a: Appearance) {
    const h = a.height;
    const bw = a.build;
    const legLen = 0.17 * h;
    const torso = 0.29 * h;
    const R = 0.27 * (0.95 + 0.05 * h);
    this.hipY = legLen + 0.04;
    const skin = a.skinTone;
    const o = outfitFor(a, this.season, this.day);
    const printed = o === 'hawaii' || o === 'sport' || o === 'radierkopf' ? PRINTED[o] : null;
    const cargo = o === 'bandshirt' || o === 'polo' || o === 'jacke';

    // Farben je Outfit
    const jeans = '#5b6f99';
    const darkPants = '#2f3340';
    let top = a.outfitColor;
    let pants = darkPants;
    let skirtColor: string | null = null;
    let skirtLen = 0;
    switch (o) {
      case 'kleid':
        skirtColor = a.outfitColor;
        skirtLen = torso * 0.95;
        break;
      case 'pulli':
      case 'strickjacke':
        skirtColor = a.accentColor === '#ffffff' ? jeans : a.accentColor;
        skirtLen = torso * 0.45;
        break;
      case 'mantel':
        skirtColor = a.outfitColor;
        skirtLen = torso * 1.05;
        break;
      case 'parka':
        // Parka: reicht bis über den Po (wie ein kurzer Mantel), darunter die Hose
        skirtColor = a.outfitColor;
        skirtLen = torso * 0.52;
        pants = a.accentColor;
        break;
      case 'daune':
        pants = a.accentColor;
        break;
      case 'latzhose':
        top = a.accentColor;
        pants = a.outfitColor;
        break;
      case 'hemd':
        pants = a.accentColor === '#ffffff' ? '#7d6a73' : a.accentColor;
        break;
      case 'weste':
      case 'steppweste':
        top = a.accentColor;
        pants = jeans;
        break;
      case 'streifenhemd':
        pants = darkPants;
        break;
      case 'hoodie':
      case 'troyer':
        pants = a.accentColor;
        break;
      case 'sweatshirt':
      case 'shorts':
      case 'sommer':
      case 'fleece':
        pants = a.accentColor === a.outfitColor ? (o === 'fleece' ? jeans : '#3a3a44') : a.accentColor;
        break;
      case 'hawaii':
      case 'sport':
      case 'radierkopf':
        top = PRINTED[o].cloth;
        pants = PRINTED[o].pants;
        break;
      case 'bandshirt':
      case 'polo':
      case 'jacke':
        pants = a.accentColor;
        break;
    }
    const shoes = shoesFor(a, this.season);
    const coat = o === 'mantel' || o === 'parka';
    let legColor = skirtColor && !coat ? (o === 'kleid' ? '#3a3440' : skin) : pants;
    // zu Stiefeln im Winter: blickdichte Strumpfhose statt nackter Beine
    if (shoes === 'stiefel' && legColor === skin) legColor = '#2a2730';

    // Beine (Drehpunkt an der Hüfte)
    for (const side of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(side * 0.066 * bw, this.hipY, 0);
      if (o === 'shorts' || o === 'sommer') {
        // kurze Hose: oben Stoff, darunter Beine
        leg.add(part(cylinder, skin, 0.04 * Math.min(1.15, bw), legLen, 0.04, 0, -legLen / 2, 0));
        leg.add(part(cylinder, pants, 0.054 * Math.min(1.15, bw), legLen * 0.42, 0.054, 0, -legLen * 0.21, 0));
      } else if (printed) {
        // weite Anzughose: unten ausgestellt, mit Bügelfalte
        leg.add(part(flare, legColor, 0.066 * Math.min(1.15, bw), legLen, 0.064, 0, -legLen / 2, 0));
        leg.add(part(box, lighten(legColor, 0.12), 0.004, legLen * 0.9, 0.004, 0, -legLen / 2, 0.056));
      } else {
        leg.add(part(cylinder, legColor, 0.044 * Math.min(1.15, bw), legLen, 0.044, 0, -legLen / 2, 0));
        if (cargo) {
          // Cargohose: aufgesetzte Seitentasche mit Klappe
          leg.add(part(box, darken(legColor, 0.12), 0.014, legLen * 0.3, 0.05, side * 0.044, -legLen * 0.45, 0));
          leg.add(part(box, darken(legColor, 0.2), 0.016, legLen * 0.06, 0.052, side * 0.045, -legLen * 0.31, 0));
        }
      }
      const footY = -legLen - 0.005;
      if (shoes === 'stiefel') {
        // Schnürstiefel: schwarzer Schaft, klobige Sohle mit gelber Naht
        const leather = '#1f1d22';
        leg.add(part(cylinder, leather, 0.05, legLen * 0.5, 0.05, 0, -legLen * 0.75, 0));
        leg.add(part(sphere, leather, 0.064, 0.046, 0.084, 0, footY + 0.004, 0.022));
        leg.add(part(cylinder, '#e3c04f', 0.067, 0.006, 0.088, 0, footY - 0.02, 0.022));
        leg.add(part(cylinder, '#3a3439', 0.066, 0.02, 0.087, 0, footY - 0.032, 0.022));
        for (let i = 0; i < 3; i++) leg.add(part(box, '#4a454c', 0.03, 0.005, 0.006, 0, -legLen * (0.62 + i * 0.12), 0.05));
      } else if (shoes === 'chunky' || shoes === 'chunky-schwarz') {
        // Chunky-Sneaker: klobig, dicke gestufte Sohle
        const black = shoes === 'chunky-schwarz';
        const upper = black ? '#1e1e22' : '#f7f5f1';
        leg.add(part(sphere, upper, 0.066, 0.048, 0.09, 0, footY + 0.006, 0.024));
        leg.add(part(cylinder, black ? '#2c2c31' : '#e9e5df', 0.07, 0.024, 0.094, 0, footY - 0.024, 0.024));
        leg.add(part(cylinder, black ? '#3a3a40' : '#d9d4cc', 0.071, 0.01, 0.095, 0, footY - 0.04, 0.024));
        leg.add(part(box, black ? '#4a4a52' : '#c9c4bc', 0.03, 0.012, 0.006, side * 0.025, footY + 0.012, 0.1));
      } else if (shoes === 'sneaker') {
        // weiße Sneaker mit heller Sohle
        leg.add(part(sphere, '#f7f5f1', 0.058, 0.04, 0.08, 0, footY, 0.022));
        leg.add(part(cylinder, '#e4e0da', 0.06, 0.016, 0.083, 0, footY - 0.026, 0.022));
      } else {
        leg.add(part(sphere, o === 'mantel' || o === 'kleid' ? '#3b2f36' : '#5a4038', 0.06, 0.042, 0.078, 0, footY, 0.02));
      }
      this.body.add(leg);
      this.legs.push(leg);
    }

    // Rumpf
    const torsoY = this.hipY + torso / 2;
    const topR = 0.108 * bw;
    if (skirtColor) {
      const flare = o === 'parka' ? 1.1 : o === 'mantel' ? 1.15 : 1.28;
      const sw = o === 'parka' ? 1.34 : 1.25;
      const skirt = part(new THREE.CylinderGeometry(1, flare, 1, 20), skirtColor, topR * sw, skirtLen, topR * (sw - 0.07), 0, this.hipY - 0.03 + skirtLen / 2 - (o === 'parka' ? 0.05 : o === 'mantel' ? 0.06 : 0), 0);
      this.body.add(skirt);
    } else {
      this.body.add(part(cylinder, pants, 0.12 * bw, torso * 0.42, 0.11 * bw, 0, this.hipY + torso * 0.15, 0));
    }

    let shirtMat: THREE.Material = toon(top);
    if (o === 'streifenhemd') {
      const tex = stripeTexture(a.outfitColor, a.accentColor);
      this.extraTextures.push(tex);
      shirtMat = new THREE.MeshToonMaterial({ map: tex });
    }
    const street = o === 'sweatshirt' || o === 'shorts' || o === 'fleece' || !!printed;
    const summer = o === 'sommer';
    /** kurze Ärmel */
    const shortSleeves = summer || o === 'bandshirt' || o === 'polo' || o === 'steppweste';
    // Oversize: weiter & länger (reicht über die Hüfte); „very oversized“ bei den Druck-Sweatshirts
    const big = printed ? 1.4 : o === 'fleece' ? 1.38 : 1.3;
    const shirtShape: [number, number, number, number, number] = street
      ? [0.9, topR * big, torso * (printed ? 1.04 : 0.98), topR * (big - 0.1), torsoY + torso * (printed ? -0.01 : 0.02)]
      : summer
        ? [0.86, topR * 1.18, torso * 0.7, topR * 1.08, torsoY + torso * 0.15]
        : o === 'daune'
          ? [0.86, topR * 1.42, torso * 1.04, topR * 1.32, torsoY - torso * 0.02]
          : o === 'parka'
            ? [0.84, topR * 1.3, torso * 0.9, topR * 1.2, torsoY + torso * 0.05]
            : o === 'jacke'
              ? [0.84, topR * 1.24, torso * 0.92, topR * 1.14, torsoY + torso * 0.04]
              : o === 'bandshirt' || o === 'polo'
                ? [0.84, topR * 1.2, torso * 0.84, topR * 1.12, torsoY + torso * 0.08]
                : [0.82, topR * 1.15, torso * 0.78, topR * 1.05, torsoY + torso * 0.11];
    const [taper, ssx, ssy, ssz, sy] = shirtShape;
    this.body.add(part(new THREE.CylinderGeometry(taper, 1, 1, 20), shirtMat, ssx, ssy, ssz, 0, sy, 0));
    const printKind: PrintKind | null = printed ? printed.print : o === 'bandshirt' ? 'band' : null;
    if (printKind) {
      const variant = this.day ? hashDay(this.day) % BAND_NAMES.length : 0;
      const tex = new THREE.CanvasTexture(drawPrint(printKind, variant, a.band));
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      this.extraTextures.push(tex);
      this.body.add(printDecal(tex, taper, ssx, ssy, ssz, sy, printed ? [-0.3, 0.32] : [-0.24, 0.38], printed ? 1.6 : 1.55));
    }
    const neckY = this.hipY + torso * 0.98;

    // Outfit-Details
    if (o === 'kleid') {
      for (const s of [-1, 1]) this.body.add(part(sphereLow, a.accentColor, 0.05, 0.022, 0.035, s * 0.04, neckY, 0.075));
    }
    if (o === 'latzhose') {
      this.body.add(part(cylinder, a.outfitColor, 0.085 * bw, torso * 0.42, 0.012, 0, torsoY + 0.02, 0.1 * bw));
      for (const s of [-1, 1]) this.body.add(part(sphereLow, '#fff6d8', 0.014, 0.014, 0.014, s * 0.055, torsoY + 0.13, 0.11 * bw));
    }
    if (o === 'strickjacke') {
      this.body.add(part(cylinder, a.accentColor, 0.04, torso * 0.7, 0.012, 0, torsoY + 0.03, topR * 1.02 + 0.005));
      for (let i = 0; i < 3; i++) this.body.add(part(sphereLow, lighten(a.outfitColor, 0.6), 0.012, 0.012, 0.012, 0.035, torsoY + 0.1 - i * 0.06, topR * 1.05 + 0.01));
    }
    if (o === 'hemd' || o === 'weste' || o === 'streifenhemd') {
      // Kragen
      const collar = o === 'streifenhemd' ? a.outfitColor : lighten(top, 0.3);
      for (const s of [-1, 1]) {
        const col = part(box, collar, 0.062, 0.035, 0.014, s * 0.034, neckY - 0.008, topR * 0.93);
        col.rotation.z = s * (o === 'streifenhemd' ? 0.1 : 0.5);
        this.body.add(col);
      }
    }
    if (o === 'weste') {
      // Weste: vorne offen, mit Knöpfen
      const vest = mesh(new THREE.CylinderGeometry(topR * 1.02, topR * 1.2, torso * 0.74, 20, 1, true, 0.32, Math.PI * 2 - 0.64), toon(a.outfitColor, { side: THREE.DoubleSide }));
      vest.position.y = torsoY + torso * 0.1;
      this.body.add(vest);
      for (let i = 0; i < 3; i++) this.body.add(part(sphereLow, '#c9c3b8', 0.011, 0.011, 0.011, 0.032, torsoY + 0.08 - i * 0.055, topR * 1.12));
    }
    if (o === 'steppweste') {
      // Steppweste: ärmellos, vorne mit Reißverschluss, waagerechte Steppnähte; darunter ein T-Shirt mit rundem Halsausschnitt
      const tee = mesh(new THREE.TorusGeometry(topR * 0.5, 0.01, 6, 18), toon(darken(a.accentColor, 0.08)));
      tee.rotation.x = Math.PI / 2;
      tee.position.y = neckY - 0.01;
      this.body.add(tee);
      const vh = torso * 0.8;
      const vy = torsoY + torso * 0.08;
      const vest = mesh(new THREE.CylinderGeometry(topR * 1.05, topR * 1.22, vh, 20, 1, true, 0.22, Math.PI * 2 - 0.44), toon(a.outfitColor, { side: THREE.DoubleSide }));
      vest.position.y = vy;
      this.body.add(vest);
      // Steppnähte als flache Ringe (etwas heller als die Weste)
      const seam = toon(lighten(a.outfitColor, 0.22));
      for (let i = 1; i < 5; i++) {
        const f = i / 5;
        const r = topR * (1.22 - (1.22 - 1.05) * f) + 0.004;
        const ring = mesh(new THREE.TorusGeometry(r, 0.0045, 4, 24, Math.PI * 2 - 0.5), seam);
        ring.rotation.x = Math.PI / 2;
        ring.rotation.z = Math.PI / 2 + 0.25;
        ring.position.y = vy - vh / 2 + vh * f;
        this.body.add(ring);
      }
      // Reißverschluss-Kanten
      for (const s of [-1, 1]) this.body.add(part(box, darken(a.outfitColor, 0.15), 0.008, vh * 0.95, 0.006, s * 0.028, vy, topR * 1.14));
      // Stehkragen der Weste
      const collar = mesh(new THREE.CylinderGeometry(topR * 0.62, topR * 0.68, 0.035, 18, 1, true, 0.5, Math.PI * 2 - 1.0), toon(a.outfitColor, { side: THREE.DoubleSide }));
      collar.position.y = neckY - 0.005;
      this.body.add(collar);
    }
    if (o === 'hoodie') {
      // Kapuze im Nacken, Kordeln, Reißverschluss
      const hood = part(sphereLow, darken(a.outfitColor, 0.08), topR * 1.15, 0.07, topR * 0.8, 0, neckY - 0.01, -topR * 0.55);
      this.body.add(hood);
      for (const s of [-1, 1]) this.body.add(part(cylinder, '#1e1e24', 0.006, 0.09, 0.006, s * 0.03, neckY - 0.06, topR * 1.02));
      this.body.add(part(box, '#1e1e24', 0.008, torso * 0.65, 0.006, 0, torsoY + 0.02, topR * 1.05));
    }
    if (summer) {
      // kurzes Shirt: runder Halsausschnitt, kleines eigenes Emblem
      const neck = mesh(new THREE.TorusGeometry(topR * 0.5, 0.01, 6, 18), toon(darken(a.outfitColor, 0.1)));
      neck.rotation.x = Math.PI / 2;
      neck.position.y = neckY - 0.01;
      this.body.add(neck);
      this.body.add(part(sphereLow, lighten(a.outfitColor, 0.75), 0.018, 0.018, 0.006, 0.04, torsoY + 0.08, topR * 1.1));
    }
    if (o === 'sweatshirt' || o === 'shorts' || printed) {
      // Rippbündchen unten & am Hals (Druck-Sweatshirts: großes Motiv statt kleinem Emblem)
      this.body.add(part(cylinder, darken(top, 0.12), ssx, 0.03, ssz, 0, sy - ssy / 2 + 0.012, 0));
      const neck = mesh(new THREE.TorusGeometry(topR * 0.58, 0.014, 6, 18), toon(darken(top, 0.12)));
      neck.rotation.x = Math.PI / 2;
      neck.position.y = neckY - 0.005;
      this.body.add(neck);
      if (!printed) {
        // kleines Emblem auf der Brust (eigenes Design, keine Marke)
        const emblem = lighten(a.outfitColor, 0.75);
        this.body.add(part(box, emblem, 0.07, 0.022, 0.006, 0.0, torsoY + 0.07, topR * 1.2));
        this.body.add(part(sphereLow, emblem, 0.016, 0.016, 0.006, 0.0, torsoY + 0.035, topR * 1.2));
      }
    }
    if (o === 'bandshirt') {
      const neck = mesh(new THREE.TorusGeometry(topR * 0.5, 0.01, 6, 18), toon(lighten(top, 0.12)));
      neck.rotation.x = Math.PI / 2;
      neck.position.y = neckY - 0.012;
      this.body.add(neck);
    }
    if (o === 'polo' || o === 'jacke') {
      // Polokragen bzw. Jackenkragen + Knopfleiste
      const collarColor = o === 'polo' ? darken(top, 0.06) : darken(top, 0.12);
      for (const s2 of [-1, 1]) {
        const col = part(box, collarColor, 0.07, 0.04, 0.016, s2 * 0.036, neckY - 0.01, topR * (o === 'jacke' ? 0.98 : 0.92));
        col.rotation.z = s2 * 0.45;
        this.body.add(col);
      }
      const n = o === 'polo' ? 2 : 4;
      for (let i = 0; i < n; i++) this.body.add(part(sphereLow, o === 'polo' ? lighten(top, 0.5) : '#2a2a2e', 0.009, 0.009, 0.008, 0, neckY - 0.04 - i * (o === 'polo' ? 0.03 : 0.055), topR * (o === 'jacke' ? 1.25 : 1.09)));
      if (o === 'jacke') {
        // Brusttaschen mit Klappe
        for (const s2 of [-1, 1]) {
          this.body.add(part(box, darken(top, 0.06), 0.05, 0.05, 0.008, s2 * 0.055, torsoY + 0.05, topR * 1.22));
          this.body.add(part(box, darken(top, 0.16), 0.054, 0.016, 0.01, s2 * 0.055, torsoY + 0.077, topR * 1.23));
        }
      }
    }
    if (o === 'fleece') {
      // Fleece-Jacke: Stehkragen, Reißverschluss, flauschige Flecken, Bündchen
      const fluffy = lighten(a.outfitColor, 0.05);
      const collar = mesh(new THREE.CylinderGeometry(topR * 0.68, topR * 0.8, 0.07, 18, 1, true), toon(fluffy, { side: THREE.DoubleSide }));
      collar.position.y = neckY + 0.02;
      this.body.add(collar);
      this.body.add(part(box, '#8d8a93', 0.008, torso * 0.9, 0.006, 0, torsoY + 0.0, topR * 1.29));
      this.body.add(part(cylinder, darken(a.outfitColor, 0.1), topR * 1.38, 0.035, topR * 1.28, 0, torsoY - torso * 0.47, 0));
      for (const [x, y] of [[-0.06, 0.04], [0.07, -0.03], [-0.04, -0.08], [0.05, 0.09]] as const) this.body.add(part(sphereLow, fluffy, 0.022, 0.018, 0.008, x, torsoY + y, topR * 1.27));
      for (const sx of [-1, 1]) this.body.add(part(box, darken(a.outfitColor, 0.15), 0.05, 0.004, 0.006, sx * 0.07, torsoY - 0.05, topR * 1.29));
    }
    if (o === 'troyer') {
      // Troyer: Stehkragen mit kurzem Reißverschluss
      const collar = mesh(new THREE.CylinderGeometry(topR * 0.62, topR * 0.72, 0.05, 18, 1, true), toon(darken(a.outfitColor, 0.05), { side: THREE.DoubleSide }));
      collar.position.y = neckY + 0.012;
      this.body.add(collar);
      this.body.add(part(box, '#8d8a93', 0.007, 0.09, 0.006, 0, neckY - 0.03, topR * 0.98));
      this.body.add(part(sphereLow, '#b9b6c0', 0.01, 0.014, 0.008, 0, neckY - 0.07, topR * 1.0));
    }
    if (o === 'mantel') {
      // Knöpfe
      for (let i = 0; i < 4; i++) this.body.add(part(sphereLow, darken(a.outfitColor, 0.35), 0.014, 0.014, 0.014, 0.028, torsoY + 0.09 - i * 0.07, topR * 1.08 - i * 0.003));
    }
    /** vorne Mitte (z) des Oberteils auf Höhe f (0 = Saum, 1 = oben) */
    const frontZ = (f: number) => ssz * (1 - (1 - taper) * f);
    /** Reißverschluss vorne, folgt der Schräge des Oberteils */
    const zipper = (color: string, y0: number, y1: number, out: number) => {
      const f0 = (y0 - (sy - ssy / 2)) / ssy;
      const f1 = (y1 - (sy - ssy / 2)) / ssy;
      const z0 = frontZ(f0) + out;
      const z1 = frontZ(f1) + out;
      const zip = part(box, color, 0.008, Math.hypot(y1 - y0, z1 - z0), 0.006, 0, (y0 + y1) / 2, (z0 + z1) / 2);
      zip.rotation.x = Math.atan2(z0 - z1, y1 - y0);
      this.body.add(zip);
    };
    if (o === 'daune') {
      // Daunenjacke: dicke, waagerecht abgesteppte Kammern (jede bauscht sich etwas nach außen), hoher Kragen, Reißverschluss
      const chambers = 4;
      const fill = toon(a.outfitColor);
      for (let i = 0; i < chambers; i++) {
        const f = (i + 0.5) / chambers;
        const rx = ssx * (1 - (1 - taper) * f);
        const rz = frontZ(f);
        const r = (rx + rz) / 2;
        const ring = mesh(new THREE.TorusGeometry(r - 0.012, 0.026, 8, 28), fill);
        ring.rotation.x = Math.PI / 2;
        ring.scale.set(rx / r, rz / r, (ssy / chambers) / 0.062);
        ring.position.y = sy - ssy / 2 + ssy * f;
        this.body.add(ring);
      }
      // Bündchen unten
      this.body.add(part(cylinder, darken(a.outfitColor, 0.14), ssx * 0.99, 0.022, ssz * 0.99, 0, sy - ssy / 2 + 0.008, 0));
      // hoher, gepolsterter Stehkragen (mit Schal liegt der Schal darüber)
      const collar = mesh(new THREE.CylinderGeometry(topR * 0.72, topR * 0.86, 0.08, 18, 1, true), toon(a.outfitColor, { side: THREE.DoubleSide }));
      collar.position.y = neckY + 0.025;
      this.body.add(collar);
      const rim = mesh(new THREE.TorusGeometry(topR * 0.72, 0.012, 6, 18), fill);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = neckY + 0.065;
      this.body.add(rim);
      zipper('#9a97a1', sy - ssy / 2 + 0.01, neckY + 0.05, 0.03);
    }
    if (o === 'parka') {
      // Parka: Kapuze mit Fellrand im Nacken, verdeckte Knopfleiste, aufgesetzte Taschen, Tunnelzug in der Taille
      const dark = darken(a.outfitColor, 0.12);
      this.body.add(part(sphereLow, darken(a.outfitColor, 0.06), topR * 1.15, 0.075, topR * 0.8, 0, neckY - 0.005, -topR * 0.6));
      const fur = ['#d9c7aa', '#cbb796', '#e6d7bf'];
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        const back = Math.max(0, -Math.cos(ang)); // hinten (z−) liegt der Fellrand höher und dicker
        const rr = topR * (0.82 + back * 0.12);
        this.body.add(part(sphereLow, fur[i % 3], 0.03 + back * 0.012, 0.026 + back * 0.012, 0.03, Math.sin(ang) * rr, neckY + 0.012 + back * 0.03, Math.cos(ang) * rr));
      }
      zipper(dark, this.hipY - 0.07, neckY - 0.01, 0.012);
      // Tunnelzug: ein dunklerer Streifen in der Taille
      this.body.add(part(cylinder, dark, ssx * 1.0, 0.012, ssz * 1.0, 0, this.hipY + 0.035, 0));
      for (const sx of [-1, 1]) {
        // Taschen auf dem Schoß, mit Klappe
        const px = sx * topR * 0.62;
        this.body.add(part(box, dark, 0.06, 0.045, 0.008, px, this.hipY - 0.03, topR * 1.39));
        this.body.add(part(box, darken(a.outfitColor, 0.2), 0.064, 0.014, 0.01, px, this.hipY - 0.006, topR * 1.4));
      }
    }
    const warm = o === 'mantel' || o === 'daune' || o === 'parka';
    const scarfColor = a.scarf || (o === 'mantel' ? a.accentColor : '');
    if (scarfColor) {
      // Schal (Mantel, Jacke) bzw. Halstuch mit Knoten
      const thick = warm ? 0.032 : 0.022;
      const jacket = o === 'daune' || o === 'parka';
      const scarf = mesh(new THREE.TorusGeometry(topR * (jacket ? 0.86 : 0.74), thick, 8, 18), toon(scarfColor));
      scarf.rotation.x = Math.PI / 2;
      scarf.position.y = neckY + (jacket ? 0.03 : 0.005);
      this.body.add(scarf);
      if (warm) {
        const end = part(box, scarfColor, 0.045, 0.12, 0.02, -0.035, neckY - 0.07, jacket ? frontZ(0.85) + 0.022 : topR * 1.02);
        end.rotation.z = 0.15;
        this.body.add(end);
      } else {
        this.body.add(part(sphereLow, scarfColor, 0.034, 0.028, 0.026, 0.014, neckY - 0.004, topR * 0.9));
        const tip = part(cone, scarfColor, 0.065, 0.075, 0.014, 0.014, neckY - 0.05, topR * 0.98);
        tip.rotation.z = Math.PI;
        this.body.add(tip);
      }
    }

    // feine Halskette: liegt als kleines U vorne auf der Brust (unter Mantel & Jacke verschwindet sie)
    if (a.chain && !warm) {
      const r = topR * 0.42;
      const chain = mesh(new THREE.TorusGeometry(r, 0.006, 5, 20, Math.PI), toon('#e0bd5a'));
      chain.rotation.set(-0.3, 0, Math.PI);
      chain.position.set(0, neckY - 0.012, topR * 0.98);
      this.body.add(chain);
    }

    // Hawaii-Blumenkette: ein Kranz aus kleinen Blüten außen um den Kragen des Oberteils (auch über Oversize-Sweatshirts), vorne etwas tiefer
    if (a.lei) {
      const colors = ['#f7a8be', '#ffd38f', '#fff6e8', '#f4a37a', '#e88ab8'];
      const n = 18;
      const rx = Math.max(topR * 0.8, taper * ssx) + 0.012;
      const rz = Math.max(topR * 0.8, taper * ssz) + 0.012;
      const top = Math.min(neckY, sy + ssy / 2);
      for (let i = 0; i < n; i++) {
        const ang = (i / n) * Math.PI * 2;
        const front = Math.max(0, Math.cos(ang)); // vorne (z+) hängt die Kette tiefer
        const flower = part(sphereLow, colors[i % colors.length], 0.034, 0.026, 0.034, Math.sin(ang) * rx * (1 + front * 0.05), top - 0.005 - front * 0.07, Math.cos(ang) * rz * (1 + front * 0.12));
        this.body.add(flower);
      }
    }

    // Arme (Drehpunkt an der Schulter)
    const shoulderY = this.hipY + torso * 0.92;
    const sleeve = o === 'weste' ? a.accentColor : top;
    const sleeveMat: THREE.Material = o === 'streifenhemd' ? shirtMat : toon(sleeve);
    for (const side of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(side * (topR + 0.035), shoulderY, 0);
      arm.rotation.z = side * 0.25;
      const thick = street ? (printed ? 1.42 : o === 'fleece' ? 1.4 : 1.28) : o === 'daune' ? 1.5 : o === 'parka' ? 1.24 : o === 'jacke' ? 1.12 : 1;
      const bulky = street || o === 'daune' || o === 'parka';
      if (shortSleeves) {
        // kurze Ärmel, darunter nackter Arm
        arm.add(part(capsule, skin, 0.03 * Math.min(1.15, bw), 0.07 * Math.min(1.1, h), 0.03, 0, -0.105, 0));
        arm.add(part(sphere, sleeveMat, 0.045 * Math.min(1.15, bw), 0.05, 0.045, 0, -0.025, 0));
      } else arm.add(part(capsule, sleeveMat, 0.035 * Math.min(1.15, bw) * thick, (bulky ? 0.075 : 0.1) * Math.min(1.1, h), 0.035 * thick, 0, bulky ? -0.065 : -0.08, 0));
      if (o === 'daune') {
        // gesteppte Ärmel: zwei gepolsterte Wülste
        const ar = 0.035 * Math.min(1.15, bw) * thick;
        for (const y of [-0.055, -0.1]) {
          const ring = mesh(new THREE.TorusGeometry(ar - 0.006, 0.011, 6, 16), sleeveMat);
          ring.rotation.x = Math.PI / 2;
          ring.position.y = y * Math.min(1.1, h);
          arm.add(ring);
        }
      }
      if ((o === 'polo' || o === 'jacke') && side === 1) {
        // Abzeichen am linken Oberarm (eigenes Design: Knopf-Patch, keine echte Marke)
        const r = (shortSleeves ? 0.047 : 0.035 * thick) * Math.min(1.15, bw);
        const patch = part(box, '#d9d2b6', 0.028, 0.03, 0.006, r * 0.55, -0.045, r * 0.82);
        patch.rotation.y = 0.6;
        arm.add(patch);
        arm.add(part(box, '#3e4a3c', 0.02, 0.006, 0.007, r * 0.55, -0.034, r * 0.84));
        for (const dx of [-0.008, 0.008]) arm.add(part(sphereLow, '#2a2a2e', 0.003, 0.003, 0.003, r * 0.55 + dx * 0.8, -0.054, r * 0.86));
      }
      arm.add(part(sphere, skin, 0.038, 0.038, 0.038, 0, -0.17 * Math.min(1.1, h), 0));
      this.handY = -0.17 * Math.min(1.1, h);
      this.body.add(arm);
      this.arms.push(arm);
    }

    // Kopf (kräftige Figuren haben etwas rundere Gesichter)
    const headY = this.hipY + torso + R * 0.82;
    this.head = new THREE.Group();
    this.head.position.y = headY;
    this.body.add(this.head);
    const wide = 1 + (bw - 1) * 0.35;
    const oval = a.faceShape === 'oval';
    this.head.add(part(oval ? sphereOval : sphere, skin, R * wide, R * 0.93, R * 0.95));
    if (oval) {
      // schmales Kinn: Kopf etwas tiefer setzen und ein kleiner Hals, damit keine Lücke entsteht
      this.head.position.y -= R * 0.08;
      this.head.add(part(cylinder, skin, R * 0.2, R * 0.3, R * 0.18, 0, -R * 0.72, -R * 0.05));
    }
    for (const s of [-1, 1]) this.head.add(part(sphere, skin, R * 0.17, R * 0.21, R * 0.12, s * R * 0.97 * wide, -R * 0.05, 0));

    this.faceOpen = faceTexture(a, false);
    this.faceBlink = faceTexture(a, true);
    const faceGeo = new THREE.SphereGeometry(R * 1.005, 28, 18, FRONT - FACE_PHI / 2, FACE_PHI, FACE_THETA_START, FACE_THETA);
    if (oval) taperChin(faceGeo, R * 1.005);
    this.face = new THREE.Mesh(faceGeo, faceMaterial(this.faceOpen));
    this.face.scale.set(wide, 0.93, 0.95);
    this.head.add(this.face);

    // Bart
    if (a.beard === 'schnurrbart') {
      const bc = a.beardColor || lighten(a.hairColor, 0.05);
      for (const s of [-1, 1]) {
        // zwischen Nase und Mund (der Mund liegt bei etwa -0.15 R)
        const m = part(sphereLow, bc, R * 0.16, R * 0.055, R * 0.06, s * R * 0.13, -R * 0.085, R * 0.92);
        m.rotation.z = s * -0.18;
        this.head.add(m);
      }
    } else if (a.beard === 'stoppel') {
      // Dreitagebart: dieselbe Form wie der kurze Bart, aber hauteng und nur als Schatten (Haut + Haarfarbe gemischt)
      const bc = mixHex(a.skinTone, a.beardColor || a.hairColor, 0.48);
      const stubble = beardShell(R * 1.012, bc, 2.02, 1.6, 2.66);
      if (oval) taperChin(stubble.geometry, R * 1.012);
      stubble.scale.set(wide, 0.93, 0.95);
      this.head.add(stubble);
      // Oberlippe: ganz flacher Schatten statt Schnurrbart
      const lip = part(sphereLow, mixHex(a.skinTone, a.beardColor || a.hairColor, 0.42), R * 0.17, R * 0.035, R * 0.025, 0, -R * 0.105, R * 0.928);
      this.head.add(lip);
    } else if (a.beard === 'kurz' || a.beard === 'voll') {
      const bc = a.beardColor || lighten(a.hairColor, 0.05);
      const full = a.beard === 'voll';
      // Ein Stück: Koteletten an den Seiten hoch, in der Mitte bis knapp unter die Unterlippe (Mund bleibt frei)
      const beard = beardShell(R * 1.03, bc, full ? 1.88 : 1.98, full ? 1.45 : 1.55, full ? 2.75 : 2.62);
      if (oval) taperChin(beard.geometry, R * 1.03);
      beard.scale.set(wide, 0.93, 0.95);
      this.head.add(beard);
      // Schnurrbart: zwischen Nase und Mund, an den Enden leicht hängend
      for (const s of [-1, 1]) {
        const m = part(sphereLow, bc, R * 0.15, R * 0.06, R * 0.06, s * R * 0.12, -R * 0.115, R * 0.925);
        m.rotation.z = s * -0.2;
        this.head.add(m);
      }
    }

    addHair(this.head, a, R);
    if (a.hat) this.addHat(a, R);

    // Creolen
    if (a.earrings) {
      const gold = toon('#e3c15c');
      for (const s of [-1, 1]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(R * 0.085, R * 0.02, 6, 14), gold);
        ring.position.set(s * R * 1.0 * wide, -R * 0.3, R * 0.05);
        ring.rotation.y = Math.PI / 2;
        this.head.add(ring);
      }
    }

    // Brille
    if (a.glasses) {
      const frame = toon(a.glassesShape === 'eckig' ? '#4a3c44' : '#7a5e6a');
      for (const s of [-1, 1]) {
        let ring: THREE.Mesh;
        if (a.glassesShape === 'eckig') {
          const shape = new THREE.Shape();
          shape.moveTo(-R * 0.22, -R * 0.13);
          shape.lineTo(R * 0.22, -R * 0.13);
          shape.lineTo(R * 0.22, R * 0.13);
          shape.lineTo(-R * 0.22, R * 0.13);
          shape.closePath();
          const hole = new THREE.Path();
          hole.moveTo(-R * 0.19, -R * 0.1);
          hole.lineTo(-R * 0.19, R * 0.1);
          hole.lineTo(R * 0.19, R * 0.1);
          hole.lineTo(R * 0.19, -R * 0.1);
          hole.closePath();
          shape.holes.push(hole);
          ring = new THREE.Mesh(new THREE.ShapeGeometry(shape), frame);
        } else {
          ring = new THREE.Mesh(new THREE.TorusGeometry(R * 0.2, R * 0.025, 6, 18), frame);
        }
        ring.position.set(s * R * 0.3 * wide, -R * 0.06, R * 0.95);
        ring.rotation.y = s * 0.25;
        this.head.add(ring);
      }
      const bridge = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.02, R * 0.02, R * 0.2, 5), frame);
      bridge.rotation.z = Math.PI / 2;
      bridge.position.set(0, -R * 0.03, R * 0.99);
      this.head.add(bridge);
    }

    this.root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh && obj !== this.face) {
        obj.castShadow = true;
        obj.receiveShadow = false;
      }
    });
  }

  /** Pose anwenden (Laufen, Sitzen, Atmen, Blinzeln) */
  pose(p: ChibiPose) {
    const fm = this.face.material as THREE.MeshToonMaterial;
    const want = p.blink ? this.faceBlink : this.faceOpen;
    if (fm.map !== want) fm.map = want;

    const bench = p.sitting && p.work === 'stemmen';
    if (!bench) {
      this.body.position.z = 0;
      for (const arm of this.arms) arm.scale.y = 1;
    }
    if (bench) {
      // Bankdrücken: auf dem Rücken, gedreht um die Hüfte (nicht um die Füße), Arme drücken nach oben
      const k = (Math.sin(p.t * 2.2) + 1) / 2;
      this.body.rotation.x = -Math.PI / 2;
      this.body.position.y = 0;
      this.body.position.z = this.hipY;
      for (const leg of this.legs) leg.rotation.x = -0.35;
      for (const arm of this.arms) {
        arm.rotation.x = -Math.PI / 2;
        arm.rotation.z = 0;
        arm.scale.y = 0.55 + 0.45 * k;
      }
      this.head.rotation.x = 0;
      this.head.rotation.z = 0;
      this.body.scale.y = 1;
      return;
    }
    if (p.sitting) {
      this.body.rotation.x = 0;
      this.body.position.y = -this.hipY + 0.02;
      for (const leg of this.legs) leg.rotation.x = -Math.PI / 2.2;
      for (const [i, arm] of this.arms.entries()) {
        arm.rotation.x = -0.5;
        arm.rotation.z = (i === 0 ? -1 : 1) * 0.15;
      }
      this.head.rotation.z = Math.sin(p.t * 0.7) * 0.04;
      this.body.scale.y = 1 + Math.sin(p.t * 2) * 0.01;
      if (p.work === 'tippen') {
        // Unterarme vor, Finger flitzen abwechselnd; Kopf leicht gesenkt, ab und zu ein Blick
        for (const [i, arm] of this.arms.entries()) {
          arm.rotation.x = -1.25 + Math.sin(p.t * 16 + i * Math.PI) * 0.1;
          arm.rotation.z = (i === 0 ? -1 : 1) * 0.1;
        }
        this.head.rotation.x = 0.12 + Math.sin(p.t * 0.6) * 0.03;
        this.head.rotation.y = Math.sin(p.t * 0.35) * 0.12;
      }
      return;
    }
    this.head.rotation.z = 0;
    this.head.rotation.y = 0;
    if (p.moving) {
      const swing = Math.sin(p.step * Math.PI) * (p.running ? 0.75 : 0.55);
      this.legs[0].rotation.x = swing;
      this.legs[1].rotation.x = -swing;
      this.arms[0].rotation.x = -swing * 0.9;
      this.arms[1].rotation.x = swing * 0.9;
      this.body.position.y = Math.abs(Math.sin(p.step * Math.PI)) * (p.running ? 0.05 : 0.03);
      this.body.scale.y = 1;
      this.head.rotation.x = 0.04;
    } else {
      for (const leg of this.legs) leg.rotation.x = 0;
      for (const arm of this.arms) arm.rotation.x = 0;
      this.body.position.y = 0;
      this.body.scale.y = 1 + Math.sin(p.t * 2.4) * 0.012;
      this.head.rotation.x = Math.sin(p.t * 0.9) * 0.02;
      // nach einer Weile Stillstehen: sich gemütlich umschauen
      const idle = p.idle ?? 0;
      if (idle > 4) {
        const look = Math.min(1, (idle - 4) / 1.5);
        this.head.rotation.y = Math.sin(p.t * 0.45) * Math.max(0, Math.sin(p.t * 0.17)) * 0.45 * look;
      }
    }
    this.arms[0].rotation.z = -0.25;
    this.arms[1].rotation.z = 0.25;
    if (p.armForward !== undefined) {
      this.arms[0].rotation.x = p.armForward;
      this.arms[0].rotation.z = -0.12;
    }
    if (p.cheer !== undefined && !p.moving) {
      // Sprung: kurz in die Knie, hoch, landen – Arme nach oben
      const k = p.cheer;
      const hop = Math.sin(Math.min(1, k / 0.8) * Math.PI);
      this.body.position.y = hop * 0.24;
      this.body.scale.y = k < 0.12 ? 1 - k * 0.6 : 1 + hop * 0.05;
      const up = Math.sin(Math.min(1, k * 1.25) * Math.PI);
      for (const [i, arm] of this.arms.entries()) {
        // nach vorn-oben (vor den Haaren sichtbar), leicht gespreizt
        arm.rotation.x = -up * 2.5;
        arm.rotation.z = (i === 0 ? -1 : 1) * (0.25 + up * 0.5);
      }
      for (const leg of this.legs) leg.rotation.x = 0;
      this.head.rotation.x = -hop * 0.12;
    }
    this.body.rotation.x = 0;
    this.body.rotation.z = 0;
    if (p.squat !== undefined && !p.moving) {
      // Kniebeuge: Beine nach vorn, Hüfte so weit runter, dass die Füße am Boden bleiben; Arme gestreckt nach vorn
      const a = Math.min(1, Math.max(0, p.squat)) * 1.15;
      for (const leg of this.legs) leg.rotation.x = -a;
      this.body.position.y = -this.hipY * (1 - Math.cos(a));
      for (const [i, arm] of this.arms.entries()) {
        arm.rotation.x = -0.4 - a * 1.0;
        arm.rotation.z = (i === 0 ? -1 : 1) * 0.12;
      }
      this.head.rotation.x = -0.05 + a * 0.08;
      this.body.scale.y = 1;
    }
    if (p.kiss !== undefined && !p.moving && !p.sitting) {
      // weich vorbeugen, kurz halten, zurück – Kopf leicht schräg, Hände hinter den Rücken
      const k = p.kiss;
      const lean = k < 0.25 ? Math.sin((k / 0.25) * Math.PI / 2) : k > 0.75 ? Math.sin(((1 - k) / 0.25) * Math.PI / 2) : 1;
      this.body.rotation.x = lean * 0.2;
      this.head.rotation.z = lean * 0.18;
      this.head.rotation.x = lean * 0.08;
      if (p.tiptoe) this.body.position.y = lean * 0.035;
      for (const [i, arm] of this.arms.entries()) {
        arm.rotation.x = lean * 0.5;
        arm.rotation.z = (i === 0 ? -1 : 1) * 0.15;
      }
    }
    if (p.act && !p.moving && p.armForward === undefined) this.poseAct(p.act.id, p.act.k);
    if (p.wave !== undefined && p.armForward === undefined) {
      // rechte Hand hoch und hin und her
      const k = p.wave;
      const up = Math.min(1, k * 5, (1 - k) * 5);
      this.arms[0].rotation.x = 0;
      this.arms[0].rotation.z = -(0.25 + up * 2.3) + Math.sin(k * Math.PI * 7) * 0.3 * up;
    }
  }

  /** Leerlauf-Animationen (nur im Stehen) */
  private poseAct(id: IdleAct, k: number) {
    const e = envelope(k);
    const [r, l] = this.arms;
    switch (id) {
      case 'strecken': {
        // Arme hoch über den Kopf, auf die Zehenspitzen, ganz lang machen
        const up = envelope(k, 0.3, 0.7);
        // nach vorn-oben zum „V“ (gerade nach oben oder seitlich verschwänden sie hinter Kopf & Locken)
        r.rotation.x = l.rotation.x = -up * 2.35;
        r.rotation.z = -(0.25 + up * 0.6) + Math.sin(k * Math.PI * 3) * 0.08 * up;
        l.rotation.z = 0.25 + up * 0.6 - Math.sin(k * Math.PI * 3) * 0.08 * up;
        this.body.scale.y = 1 + up * 0.08;
        this.body.position.y = up * 0.04;
        // gemütlich zur einen, dann zur anderen Seite dehnen
        this.body.rotation.z = Math.sin(k * Math.PI * 2) * 0.12 * up;
        this.head.rotation.z = Math.sin(k * Math.PI * 2) * 0.1 * up;
        this.head.rotation.x = -up * 0.18;
        break;
      }
      case 'gaehnen': {
        // Kopf in den Nacken, Hand vor den Mund, anderer Arm streckt sich ein bisschen
        r.rotation.x = -e * 2.1;
        r.rotation.z = -0.25 + e * 0.6;
        l.rotation.x = -e * 0.5;
        l.rotation.z = 0.25 + e * 0.35;
        this.head.rotation.x = -e * 0.28;
        this.body.scale.y = 1 + e * 0.03;
        break;
      }
      case 'summen': {
        // im Takt hin und her wiegen
        const beat = Math.sin(k * Math.PI * 8);
        this.body.rotation.z = beat * 0.07 * e;
        this.head.rotation.z = beat * 0.14 * e;
        this.body.position.y = Math.abs(beat) * 0.025 * e;
        r.rotation.z = -0.25 - (0.2 + beat * 0.15) * e;
        l.rotation.z = 0.25 + (0.2 - beat * 0.15) * e;
        break;
      }
      case 'wippen': {
        // Hände hinterm Rücken, mit dem Fuß wippen, umschauen
        r.rotation.x = l.rotation.x = e * 0.45;
        r.rotation.z = -0.12;
        l.rotation.z = 0.12;
        this.legs[1].rotation.x = -Math.max(0, Math.sin(k * Math.PI * 10)) * 0.28 * e;
        this.body.position.y = Math.max(0, Math.sin(k * Math.PI * 5)) * 0.015 * e;
        this.head.rotation.y = Math.sin(k * Math.PI * 2) * 0.3 * e;
        break;
      }
      case 'kraulen': {
        // vorbeugen, in die Knie, Winston kraulen
        this.body.rotation.x = e * 0.42;
        this.body.position.y = -e * 0.06;
        for (const leg of this.legs) leg.rotation.x = -e * 0.25;
        r.rotation.x = -e * (1.05 + Math.sin(k * Math.PI * 9) * 0.18);
        r.rotation.z = -0.15;
        l.rotation.x = -e * 0.3;
        this.head.rotation.x = e * 0.12;
        this.head.rotation.z = e * 0.1;
        break;
      }
      case 'haende-reiben': {
        // Hände vor der Brust aneinander reiben, ein bisschen bibbern
        const rub = Math.sin(k * Math.PI * 14) * 0.13 * e;
        r.rotation.x = -e * 1.15 + rub;
        l.rotation.x = -e * 1.15 - rub;
        r.rotation.z = -0.25 + e * 0.75;
        l.rotation.z = 0.25 - e * 0.75;
        this.body.scale.y = 1 - e * 0.025;
        this.head.rotation.z = Math.sin(k * Math.PI * 22) * 0.02 * e;
        break;
      }
      case 'regen-fuehlen': {
        // Hand ausstrecken, Handfläche nach oben, in den Himmel schauen
        r.rotation.x = -e * 1.4;
        r.rotation.z = -0.25 - e * 0.55;
        this.head.rotation.x = -e * 0.3;
        this.head.rotation.y = Math.sin(k * Math.PI * 1.5) * 0.15 * e;
        break;
      }
      case 'flocken-fangen': {
        // beide Hände nach vorn, Handflächen hoch, nach oben schauen – und ein kleiner Hüpfer, wenn eine Flocke landet
        const hop = Math.max(0, Math.sin(k * Math.PI * 3)) * 0.05 * e;
        r.rotation.x = -e * 0.9;
        l.rotation.x = -e * 0.9;
        r.rotation.z = -0.25 - e * 0.75;
        l.rotation.z = 0.25 + e * 0.75;
        this.head.rotation.x = -e * 0.35 + Math.sin(k * Math.PI * 4) * 0.05 * e;
        this.head.rotation.z = Math.sin(k * Math.PI * 2) * 0.08 * e;
        this.body.position.y += hop;
        break;
      }
    }
  }

  dispose() {
    this.disposeTextures();
  }
}
