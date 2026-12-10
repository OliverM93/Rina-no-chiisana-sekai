/**
 * Kleine Porträts für das Dialogfenster (wie in einem Anime-Spiel): Kopf und Schultern einer Figur,
 * mit Gesichtsausdruck. Gerendert mit einem eigenen kleinen Renderer (einmal je Figur & Ausdruck, danach
 * aus dem Zwischenspeicher).
 */
import * as THREE from 'three';
import { appearanceKey, type Appearance } from '../core/appearance';
import type { Season } from '../core/time';
import type { Mood } from '../data/manga';
import { Chibi3D } from './models/chibi3d';

const SIZE = 192;
/** Höchstens so viele Bilder behalten (je Figur & Ausdruck eins) */
const MAX_CACHE = 60;

export interface PortraitSpec {
  appearance: Appearance;
  season: Season;
  day: string;
}

export class Portraits {
  private renderer: THREE.WebGLRenderer | null = null;
  private failed = false;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(22, 1, 0.05, 20);
  private readonly cache = new Map<string, string>();

  constructor() {
    this.scene.add(new THREE.HemisphereLight('#ffffff', '#e8d6de', 1.7));
    const sun = new THREE.DirectionalLight('#fff4e0', 1.5);
    sun.position.set(1.5, 3, 4);
    this.scene.add(sun);
  }

  private ensureRenderer(): THREE.WebGLRenderer | null {
    if (this.renderer || this.failed) return this.renderer;
    try {
      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      this.renderer.setSize(SIZE, SIZE, false);
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    } catch {
      this.failed = true;
    }
    return this.renderer;
  }

  /** Porträt als Bild-URL (oder null, wenn WebGL nicht mag) */
  get(spec: PortraitSpec, mood?: Mood): string | null {
    const key = `${appearanceKey(spec.appearance)}|${spec.season}|${spec.day}|${mood ?? ''}`;
    const hit = this.cache.get(key);
    if (hit) return hit;
    const renderer = this.ensureRenderer();
    if (!renderer) return null;
    const chibi = new Chibi3D(spec.appearance, spec.season, spec.day);
    // leicht zur Seite gedreht wirkt lebendiger
    chibi.root.rotation.y = -0.22;
    chibi.pose({ step: 0, moving: false, running: false, sitting: false, blink: false, t: 0, mood });
    this.scene.add(chibi.root);
    const { center, radius } = chibi.headCenter();
    const dist = radius * 7.8;
    this.camera.position.set(center.x + radius * 0.4, center.y + radius * 0.35, center.z + dist);
    this.camera.lookAt(center.x, center.y - radius * 0.3, center.z);
    renderer.render(this.scene, this.camera);
    const url = renderer.domElement.toDataURL('image/png');
    this.scene.remove(chibi.root);
    chibi.dispose();
    if (this.cache.size >= MAX_CACHE) {
      const first = this.cache.keys().next().value;
      if (first !== undefined) this.cache.delete(first);
    }
    this.cache.set(key, url);
    return url;
  }

  dispose() {
    this.renderer?.dispose();
    this.renderer = null;
    this.cache.clear();
  }
}
