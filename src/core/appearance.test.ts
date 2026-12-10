import { describe, expect, it } from 'vitest';
import { LOOKS } from '../data/npcs/looks';
import { DEFAULT_LINA, HAIR_STYLES, OUTFITS, STREETWEAR_ROTATION, dressFor, normalizeAppearance, outfitFor, shoesFor, winterDress } from './appearance';
import { OLI_WARDROBE, WINTER_LOOKS } from '../data/npcs/looks';
import { NPCS } from '../data/npcs';

describe('Aussehen', () => {
  it('ergänzt neue Felder für alte Spielstände', () => {
    const old = { hairStyle: 'locken', hairColor: '#7b4a33', glasses: false };
    const a = normalizeAppearance(old);
    expect(a.eyeColor).toBe(DEFAULT_LINA.eyeColor);
    expect(a.freckles).toBe(DEFAULT_LINA.freckles);
    expect(a.smile).toBe('laecheln');
    expect(a.beardColor).toBe('');
    expect(a.glassesShape).toBe('rund');
    expect(a.scarf).toBe('');
    expect(a.earrings).toBe(false);
  });

  it('übernimmt Halstuch, Ohrringe, Schnurrbart und neue Frisur', () => {
    const a = normalizeAppearance({ scarf: '#3f7a62', earrings: true, beard: 'schnurrbart', hairStyle: 'glatt', outfit: 'troyer' });
    expect(a).toMatchObject({ scarf: '#3f7a62', earrings: true, beard: 'schnurrbart', hairStyle: 'glatt', outfit: 'troyer' });
    expect(normalizeAppearance({ scarf: 'grün' }).scarf).toBe('');
  });

  it('verwirft ungültige Werte', () => {
    const a = normalizeAppearance({ smile: 'böse', eyeColor: 'lila', glassesShape: 'dreieckig', hairStyle: 'irokese' });
    expect(a.smile).toBe(DEFAULT_LINA.smile);
    expect(a.eyeColor).toBe(DEFAULT_LINA.eyeColor);
    expect(a.glassesShape).toBe('rund');
    expect(a.hairStyle).toBe(DEFAULT_LINA.hairStyle);
  });

  it('alle Bewohner-Looks sind gültig', () => {
    for (const [id, look] of Object.entries(LOOKS)) expect(normalizeAppearance(look, look), id).toEqual(look);
  });

  it('Lina trägt Schwarz – Stiefel im Winter, weiße Sneaker im Sommer', () => {
    expect(DEFAULT_LINA.outfitColor).toBe(DEFAULT_LINA.accentColor);
    expect(shoesFor(DEFAULT_LINA, 'winter')).toBe('stiefel');
    expect(shoesFor(DEFAULT_LINA, 'herbst')).toBe('stiefel');
    expect(shoesFor(DEFAULT_LINA, 'sommer')).toBe('sneaker');
    expect(shoesFor(DEFAULT_LINA, 'fruehling')).toBe('sneaker');
    expect(shoesFor({ ...DEFAULT_LINA, shoes: 'stiefel' }, 'sommer')).toBe('stiefel');
    expect(normalizeAppearance({}).shoes).toBe('saison');
    expect(normalizeAppearance({ shoes: 'flipflops' }).shoes).toBe('saison');
  });

  it('Gesichtsform: Lina schmal, alte Spielstände bekommen sie automatisch', () => {
    expect(DEFAULT_LINA.faceShape).toBe('oval');
    const { faceShape: _drop, ...old } = DEFAULT_LINA;
    expect(normalizeAppearance(old, DEFAULT_LINA).faceShape).toBe('oval');
    expect(normalizeAppearance({ ...DEFAULT_LINA, faceShape: 'eckig' }, DEFAULT_LINA).faceShape).toBe('oval');
    expect(normalizeAppearance({ ...DEFAULT_LINA, faceShape: 'rund' }, DEFAULT_LINA).faceShape).toBe('rund');
  });

  it('Streetwear je nach Jahreszeit: Sommer kurz, Winter Fleece', () => {
    const a = { ...DEFAULT_LINA, outfit: 'saison' as const };
    expect(outfitFor(a, 'sommer')).toBe('sommer');
    expect(outfitFor(a, 'winter')).toBe('fleece');
    expect(outfitFor(a, 'herbst')).toBe('sweatshirt');
    expect(outfitFor({ ...a, outfit: 'kleid' }, 'winter')).toBe('kleid');
    // Standard: das Hawaii-Sweatshirt (die Jahreszeiten-Streetwear gibt es im Editor als „saison“)
    expect(DEFAULT_LINA.outfit).toBe('hawaii');
    expect(outfitFor(DEFAULT_LINA, 'winter')).toBe('hawaii');
  });

  it('Frühling & Herbst: jeden Tag ein anderes Lieblings-Sweatshirt (reproduzierbar)', () => {
    const a = { ...DEFAULT_LINA, outfit: 'saison' as const };
    const seen = new Set<string>();
    for (let d = 1; d <= 28; d++) {
      const day = `2026-10-${String(d).padStart(2, '0')}`;
      const o = outfitFor(a, 'herbst', day);
      expect(STREETWEAR_ROTATION).toContain(o);
      expect(outfitFor(a, 'herbst', day)).toBe(o);
      seen.add(o);
    }
    expect(seen.size).toBe(STREETWEAR_ROTATION.length);
    expect(outfitFor(a, 'sommer', '2026-07-01')).toBe('sommer');
    expect(outfitFor({ ...a, outfit: 'hawaii' }, 'winter', '2026-12-01')).toBe('hawaii');
  });

  it('Kleiderschrank: Oli wechselt ab und zu die Klamotten, sonst bleibt alles gleich', () => {
    const outfits = new Set<string>();
    for (let d = 1; d <= 30; d++) {
      const day = `2026-04-${String(d).padStart(2, '0')}`;
      const dressed = dressFor(LOOKS.oli, OLI_WARDROBE, day, 'oli');
      expect(dressed.beard).toBe('schnurrbart');
      expect(dressed).toEqual(dressFor(LOOKS.oli, OLI_WARDROBE, day, 'oli'));
      outfits.add(dressed.outfit);
    }
    expect([...outfits].sort()).toEqual(['bandshirt', 'jacke', 'polo', 'troyer']);
    expect(dressFor(LOOKS.oli, undefined, '2026-04-01', 'oli')).toBe(LOOKS.oli);
  });

  it('neue Outfits überstehen das Normalisieren', () => {
    for (const o of ['hawaii', 'sport', 'radierkopf', 'bandshirt', 'polo', 'jacke'] as const) {
      expect(normalizeAppearance({ ...DEFAULT_LINA, outfit: o }).outfit).toBe(o);
    }
  });
});

describe('Frisur „Fade“', () => {
  it('gibt es im Editor und bleibt beim Normalisieren erhalten', () => {
    expect(HAIR_STYLES.some((h) => h.id === 'fade')).toBe(true);
    expect(normalizeAppearance({ hairStyle: 'fade' }).hairStyle).toBe('fade');
  });
});

describe('Mo: kurze Haare, Dreitagebart, Steppweste', () => {
  it('trägt Kurzhaarschnitt, Stoppelbart und Steppweste über weißem T-Shirt', () => {
    expect(LOOKS.mo).toMatchObject({ hairStyle: 'kurzhaar', beard: 'stoppel', outfit: 'steppweste', chain: true });
  });
  it('neue Werte überstehen das Normalisieren (Editor & Spielstand)', () => {
    const a = normalizeAppearance({ hairStyle: 'kurzhaar', beard: 'stoppel', outfit: 'steppweste' });
    expect(a).toMatchObject({ hairStyle: 'kurzhaar', beard: 'stoppel', outfit: 'steppweste' });
    expect(HAIR_STYLES.some((h) => h.id === 'kurzhaar')).toBe(true);
  });
});

/** Farbton in Grad (0–360) und Sättigung (0–1) einer Hex-Farbe */
function hueSat(hex: string): [number, number] {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  if (d === 0) return [0, 0];
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, max === 0 ? 0 : d / max];
}

describe('Winterkleidung der Bewohner', () => {
  it('jeder Bewohner (und Mo) hat Wintersachen mit Mütze', () => {
    for (const id of [...NPCS.map((n) => n.id), 'mo']) {
      const look = WINTER_LOOKS[id];
      expect(look, id).toBeDefined();
      expect(look.hat, id).toBeDefined();
      expect(look.hatColor, id).toMatch(/^#[0-9a-f]{6}$/i);
      const dressed = winterDress(LOOKS[id], look);
      // warm angezogen: Mantel, Daunenjacke oder Parka
      expect(['mantel', 'daune', 'parka'], id).toContain(dressed.outfit);
    }
  });

  it('nur die Kleidung ändert sich – Gesicht, Haare, Statur bleiben', () => {
    for (const [id, look] of Object.entries(WINTER_LOOKS)) {
      const a = LOOKS[id];
      const w = winterDress(a, look);
      for (const key of ['hairStyle', 'hairColor', 'skinTone', 'height', 'build', 'beard', 'glasses', 'eyeColor', 'smile', 'faceShape', 'earrings'] as const) {
        expect(w[key], `${id}.${key}`).toEqual(a[key]);
      }
    }
    expect(winterDress(LOOKS.oli, undefined)).toBe(LOOKS.oli);
  });

  it('Oli: oben immer Schwarz (nie Grün), Hose & Schuhe bleiben aus seinem Kleiderschrank', () => {
    for (let d = 1; d <= 31; d++) {
      const day = `2026-12-${String(d).padStart(2, '0')}`;
      const dressed = dressFor(LOOKS.oli, OLI_WARDROBE, day, 'oli');
      const w = winterDress(dressed, WINTER_LOOKS.oli);
      expect(w.accentColor).toBe(dressed.accentColor);
      expect(w.shoes).toBe(dressed.shoes);
      for (const c of [w.outfitColor, w.hatColor as string]) {
        const [hue, sat] = hueSat(c);
        expect(sat < 0.25 || hue < 70 || hue > 170, `${c} ist grün`).toBe(true);
        expect(parseInt(c.slice(1, 3), 16), `${c} ist nicht schwarz`).toBeLessThan(0x40);
      }
    }
  });

  it('Thalia behält ihr grünes Halstuch, Gisela ihren königsblauen Mantel', () => {
    expect(winterDress(LOOKS.thalia, WINTER_LOOKS.thalia).scarf).toBe(LOOKS.thalia.scarf);
    expect(winterDress(LOOKS.gisela, WINTER_LOOKS.gisela)).toMatchObject({ outfit: 'mantel', outfitColor: LOOKS.gisela.outfitColor });
  });

  it('Winterjacken sind nur für Bewohner – im Editor und in Linas Spielstand gibt es sie nicht', () => {
    expect(OUTFITS.some((o) => o.id === 'daune' || o.id === 'parka')).toBe(false);
    const a = normalizeAppearance({ ...DEFAULT_LINA, outfit: 'daune', hat: 'bommel', hatColor: '#b8324a' });
    expect(a.outfit).toBe(DEFAULT_LINA.outfit);
    expect(a.hat).toBeUndefined();
  });
});
