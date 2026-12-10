/**
 * Festschmuck im Dorf: Weihnachtsbaum auf dem Dorfplatz (Advent & Weihnachten),
 * Kürbisse vor den Häusern (Halloween), Luftballons am Haus des Geburtstagskinds (Lina oder ein Bewohner).
 * Japanische Momente: Zum Hanami blühen die Laubbäume im Dorf rosa, zu Tanabata steht ein Bambus mit
 * Wunschzetteln auf dem Dorfplatz, zu Tsukimi ein Tischchen mit Dango und Herbstgräsern.
 * Feuerwerk und Sternenhimmel laufen als Oberfläche (die Kamera zeigt keinen Himmel).
 */
import * as THREE from 'three';
import type { FestivalId } from '../core/festivals';
import { isActive, type WorldMap } from '../core/worldmap';
import { makeBalloons, makeChristmasTree, makePumpkin, makeTanabataBamboo, makeTsukimiStand } from './models/buildings';
import { toon } from './materials';

export class Festivals3D {
  private group = new THREE.Group();
  private key = '';
  private glows: THREE.MeshToonMaterial[] = [];
  private lights: THREE.PointLight[] = [];
  private time = 0;
  private balloons: THREE.Group[] = [];
  /** rosa Blütenkugeln, die zum Hanami in den Baumkronen sitzen */
  private blooms: THREE.Object3D[] = [];

  constructor(
    scene: THREE.Scene,
    private readonly map: WorldMap,
    private readonly heightAt: (x: number, z: number) => number,
    /** Kronen der Laubbäume im Dorf (für die Kirschblüte zum Hanami) */
    private readonly treeCrowns: () => THREE.Object3D[] = () => [],
  ) {
    scene.add(this.group);
  }

  private ground(x: number, z: number) {
    return Math.max(0, this.heightAt(x, z));
  }

  /** Schmuck passend zu den heutigen Festen aufbauen */
  refresh(fests: readonly FestivalId[], birthdayHome: string | null = null) {
    const houses = this.map.objects.filter((o) => (o.kind === 'house' || o.kind === 'bistro' || o.kind === 'praxis') && isActive(this.map, o.id));
    const key = fests.join(',') + '|' + (birthdayHome ?? '') + '|' + houses.map((h) => h.id).join(',');
    if (key === this.key) return;
    this.key = key;
    this.group.clear();
    this.glows = [];
    this.lights = [];
    this.balloons = [];
    this.setBloom(fests.includes('hanami'));
    // Tanabata-Bambus und Tsukimi-Tischchen stehen auf der Westseite des Dorfplatzes neben dem Brunnen: Hinter dem
    // Schwarzen Brett (wo der hohe Weihnachtsbaum steht) wären sie von der Kamera aus verdeckt, die Ostseite gehört Mo
    if (fests.includes('tanabata')) {
      const bamboo = makeTanabataBamboo();
      bamboo.position.set(23.7, this.ground(23.7, 19.5), 19.5);
      this.group.add(bamboo);
    }
    if (fests.includes('tsukimi')) {
      const stand = makeTsukimiStand();
      stand.position.set(23.7, this.ground(23.7, 19.5), 19.5);
      stand.rotation.y = 0.35;
      this.group.add(stand);
    }
    if (fests.includes('advent') || fests.includes('weihnachten')) {
      const tree = makeChristmasTree();
      tree.group.position.set(24.6, this.ground(24.6, 20.8), 20.8);
      this.group.add(tree.group);
      this.glows.push(tree.glow);
      const l = new THREE.PointLight('#ffd38a', 0, 6, 1.5);
      l.position.set(24.6, 1.8, 21.4);
      this.group.add(l);
      this.lights.push(l);
    }
    if (fests.includes('halloween')) {
      const glow = new THREE.MeshToonMaterial({ color: '#ffc04a', emissive: '#ff9a2a', emissiveIntensity: 0.6 });
      this.glows.push(glow);
      for (const h of houses) {
        for (const dx of [0.7, h.w - 0.7]) {
          const p = makePumpkin(glow);
          const x = h.x + dx;
          const z = h.y + h.h + 0.25;
          p.position.set(x, this.ground(x, z), z);
          p.rotation.y = (dx - 2) * 0.12;
          p.scale.setScalar(1.5);
          this.group.add(p);
        }
      }
    }
    // Luftballons am Haus des Geburtstagskinds (Lina oder ein Bewohner)
    const bdayHome = fests.includes('geburtstag') ? 'haus-lina' : birthdayHome;
    if (bdayHome) {
      const home = this.map.objects.find((o) => o.id === bdayHome && isActive(this.map, o.id));
      if (home) {
        for (const dx of [0.3, home.w - 0.3]) {
          const b = makeBalloons();
          const x = home.x + dx;
          const z = home.y + home.h + 0.2;
          b.position.set(x, this.ground(x, z), z);
          this.group.add(b);
          this.balloons.push(b);
        }
      }
    }
  }

  /** Hanami: Jede große Kugel der Baumkronen bekommt eine rosa Blütenkugel darüber (die kleinen Blütenpunkte bleiben) */
  private setBloom(on: boolean) {
    for (const o of this.blooms) o.removeFromParent();
    this.blooms = [];
    if (!on) return;
    const pinks = [toon('#ffc4d8'), toon('#ffb0c9'), toon('#fff0f5')];
    for (const crown of this.treeCrowns()) {
      let i = 0;
      for (const child of [...crown.children]) {
        if (!(child instanceof THREE.Mesh) || child.scale.x < 0.3) continue;
        const bloom = new THREE.Mesh(child.geometry, pinks[i++ % pinks.length]);
        bloom.position.copy(child.position);
        bloom.scale.copy(child.scale).multiplyScalar(1.04);
        bloom.castShadow = child.castShadow;
        bloom.receiveShadow = child.receiveShadow;
        crown.add(bloom);
        this.blooms.push(bloom);
      }
    }
  }

  update(dt: number, night: number, visible: boolean) {
    this.time += dt;
    this.group.visible = visible;
    const lit = 0.35 + night * 1.2;
    for (const g of this.glows) g.emissiveIntensity = lit * (0.85 + Math.sin(this.time * 3) * 0.15);
    for (const l of this.lights) l.intensity = night * 2.2;
    this.balloons.forEach((b, i) => (b.rotation.z = Math.sin(this.time * 1.2 + i) * 0.06));
  }
}
