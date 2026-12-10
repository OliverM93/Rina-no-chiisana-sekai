/**
 * Manga-Zeichen und Lautmalerei in der 3D-Welt: kleine Sprites, die neben dem Kopf einer Figur aufpoppen
 * (💢, Schweißtropfen, Herz, Funkeln …) und Kana-Schriftzüge wie ドキドキ. Blütenblätter schweben bei Romantik.
 */
import * as THREE from 'three';
import type { LautId } from '../data/japanisch';
import type { MangaMark } from '../data/manga';
import { drawLaut, drawMark, LAUT_ASPECT } from '../gfx/manga';
import { easeOutBack, type Tweens } from './tweens';

export class Manga3D {
  private textures = new Map<string, THREE.CanvasTexture>();

  constructor(
    private readonly scene: THREE.Scene,
    private readonly tweens: Tweens,
  ) {}

  private texture(key: string, draw: () => HTMLCanvasElement): THREE.CanvasTexture {
    let t = this.textures.get(key);
    if (!t) {
      t = new THREE.CanvasTexture(draw());
      t.colorSpace = THREE.SRGBColorSpace;
      this.textures.set(key, t);
    }
    return t;
  }

  private sprite(map: THREE.Texture): THREE.Sprite {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, depthTest: false }));
    sp.renderOrder = 10;
    this.scene.add(sp);
    return sp;
  }

  private remove(sp: THREE.Sprite) {
    sp.removeFromParent();
    sp.material.dispose();
  }

  /**
   * Zeichen und/oder Schriftzug am Kopf zeigen. `head` = Kopfmitte, `r` = Kopfradius (Weltkoordinaten).
   */
  show(head: THREE.Vector3, r: number, mark?: MangaMark, laut?: LautId) {
    if (mark === 'blueten') this.petals(head, r);
    else if (mark) this.mark(head, r, mark);
    if (laut) this.word(head, r, laut, !!mark && mark !== 'blueten');
  }

  /** Ein Manga-Zeichen schräg über dem Kopf */
  private mark(head: THREE.Vector3, r: number, mark: MangaMark) {
    const sp = this.sprite(this.texture(`mark:${mark}`, () => drawMark(mark)));
    const base = head.clone().add(new THREE.Vector3(r * 1.05, r * 1.0, 0.05));
    const size = mark === 'gedanken' ? 0.42 : 0.3;
    const dur = mark === 'gedanken' ? 2200 : 1700;
    this.tweens.add(dur, (k) => {
      const pop = k < 0.18 ? easeOutBack(k / 0.18) : 1;
      // Ärgerader pocht, Schweißtropfen rutscht ein Stück herunter, Ausrufezeichen hüpft
      const pulse = mark === 'ader' ? 1 + Math.sin(k * Math.PI * 6) * 0.12 : 1;
      const slide = mark === 'tropfen' ? -k * 0.12 : mark === 'ausruf' || mark === 'frage' ? Math.abs(Math.sin(k * Math.PI * 3)) * 0.05 * (1 - k) : k * 0.06;
      sp.position.set(base.x, base.y + slide, base.z);
      sp.scale.setScalar(size * Math.max(0.01, pop) * pulse);
      sp.material.opacity = k < 0.8 ? 1 : 1 - (k - 0.8) / 0.2;
    }, () => this.remove(sp));
  }

  /** Lautmalerei (Kana) neben dem Kopf: springt auf, schwebt ein bisschen hoch, blendet aus */
  private word(head: THREE.Vector3, r: number, id: LautId, withMark: boolean) {
    const sp = this.sprite(this.texture(`laut:${id}`, () => drawLaut(id)));
    const side = withMark ? -1 : 1;
    const base = head.clone().add(new THREE.Vector3(side * r * 1.9, r * 1.35, 0.1));
    const w = 0.95;
    sp.material.rotation = -0.12 * side;
    this.tweens.add(2100, (k) => {
      const pop = k < 0.16 ? easeOutBack(k / 0.16) : 1;
      sp.position.set(base.x, base.y + k * 0.16, base.z);
      sp.scale.set(w * Math.max(0.01, pop), (w / LAUT_ASPECT) * Math.max(0.01, pop), 1);
      sp.material.opacity = k < 0.78 ? 1 : 1 - (k - 0.78) / 0.22;
    }, () => this.remove(sp));
  }

  /** Shōjo-Blüten: Blütenblätter schweben um die Figur und sinken langsam */
  private petals(head: THREE.Vector3, r: number) {
    const tex = this.texture('mark:blueten', () => drawMark('blueten'));
    for (let i = 0; i < 10; i++) {
      const sp = this.sprite(tex);
      const a = (i / 10) * Math.PI * 2 + Math.random() * 0.4;
      const rad = r * (1.6 + Math.random() * 1.2);
      const start = head.clone().add(new THREE.Vector3(Math.cos(a) * rad, r * (0.2 + Math.random() * 1.6), Math.sin(a) * rad * 0.6 + 0.1));
      const spin = (Math.random() - 0.5) * 6;
      const drift = (Math.random() - 0.5) * 0.3;
      const size = 0.15 + Math.random() * 0.08;
      const delay = Math.random() * 0.25;
      this.tweens.add(2600, (k) => {
        const t = Math.max(0, (k - delay) / (1 - delay));
        sp.position.set(start.x + drift * t + Math.sin(t * 9 + i) * 0.04, start.y - t * 0.55, start.z);
        sp.material.rotation = spin * t + i;
        sp.scale.setScalar(size * Math.min(1, t * 6));
        sp.material.opacity = t < 0.75 ? 1 : 1 - (t - 0.75) / 0.25;
      }, () => this.remove(sp));
    }
  }

  dispose() {
    for (const t of this.textures.values()) t.dispose();
    this.textures.clear();
  }
}
