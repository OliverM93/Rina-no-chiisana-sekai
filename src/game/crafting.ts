/**
 * Ludwigs Werkbank: Rezepte lernen und bauen.
 */
import { craft, type CraftResult, learn, missing } from '../core/crafting';
import { itemDef, maxStackOf } from '../data/items';
import { RECIPE_BY_ID, RECIPES_BY_FIND, recipeOfItem, RECIPES, type RecipeDef } from '../data/recipes';
import { itemIconUrl } from '../gfx/items';
import type { Session } from './session';

export function knownRecipes(session: Session): RecipeDef[] {
  const book = session.data?.recipes ?? [];
  return RECIPES.filter((r) => book.includes(r.id));
}

export function recipeName(r: RecipeDef): string {
  return itemDef(r.result)?.name ?? r.id;
}

/** Lernt ein Rezept (mit Meldung). Gibt `true` zurück, wenn es neu war. */
/** Wo man das Rezept zubereitet – damit der Hinweis stimmt (Gerichte gehen nicht an die Werkbank) */
export function recipeWhere(r: RecipeDef): string {
  const st = r.station ?? 'werkbank';
  if (st === 'kueche') return 'Kochen kannst du am Herd – später in deiner eigenen Küche oder bei Jens im Kochstudio.';
  if (st === 'airfryer') return 'Das geht im AirFryer – den gibt es im Möbelkatalog unter „Küche & Technik“.';
  if (st === 'apotheke') return 'Aufbrühen kannst du es in Lars\' Apotheke.';
  return 'Ab an die Werkbank.';
}

export function learnRecipe(session: Session, id: string, announce = true): boolean {
  const data = session.data;
  const r = RECIPE_BY_ID[id];
  if (!data || !r || !learn(data.recipes, id)) return false;
  session.changed();
  if (announce) session.bus.emit('toast', { text: `📜 Neues Rezept: ${recipeName(r)}! ${recipeWhere(r)}`, icon: itemIconUrl(r.result) });
  return true;
}

/**
 * Wird beim Einstecken aufgerufen: Rezeptkarten werden sofort gelernt (statt in die Tasche),
 * bei manchen Funden fällt Lina eine Idee ein. Gibt `true` zurück, wenn der Gegenstand
 * eine Rezeptkarte war (also nicht in die Tasche gehört).
 */
export function onItemObtained(session: Session, itemId: string): boolean {
  const card = recipeOfItem(itemId);
  if (card) {
    if (!learnRecipe(session, card.id)) session.bus.emit('toast', { text: `Das Rezept „${recipeName(card)}“ kennst du schon.` });
    return true;
  }
  for (const idea of RECIPES_BY_FIND[itemId] ?? []) learnRecipe(session, idea);
  return false;
}

export function missingFor(session: Session, id: string) {
  const r = RECIPE_BY_ID[id];
  return r && session.data ? missing(session.data.inventory, r) : [];
}

export function craftRecipe(session: Session, id: string): CraftResult | 'unbekannt' {
  const data = session.data;
  const r = RECIPE_BY_ID[id];
  if (!data || !r || !data.recipes.includes(id)) return 'unbekannt';
  const res = craft(data.inventory, r, maxStackOf);
  if (res === 'ok') {
    if (r.station === 'kueche' || r.station === 'airfryer') data.stats.cooked += 1;
    else if (r.station !== 'apotheke') data.stats.crafted += 1;
    session.bus.emit('sfx', 'bauen');
    session.bus.emit('fx', { kind: 'konfetti' });
    session.changed();
    session.save();
  }
  return res;
}
