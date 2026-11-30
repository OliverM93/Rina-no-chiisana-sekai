/**
 * Olis Gruß: Oli (so wie er im Spiel aussieht) erscheint groß auf dem Bildschirm und erklärt Lina das Spiel.
 * Weiter mit Klick, Leertaste oder Enter; „Überspringen“ beendet sofort. Texte: `data/intro.ts`.
 */
import { useCallback, useEffect, useState } from 'preact/hooks';
import { INTRO_LINES, INTRO_SEEN_KEY, INTRO_SPEAKER } from '../data/intro';
import { LOOKS } from '../data/npcs/looks';
import { Preview3D } from './Preview3D';

/** Hat Lina das Intro in diesem Browser schon gesehen? */
export function introSeen(): boolean {
  try {
    return localStorage.getItem(INTRO_SEEN_KEY) === '1';
  } catch {
    return true; // ohne Speicher lieber nicht bei jedem Start zeigen
  }
}

function markIntroSeen() {
  try {
    localStorage.setItem(INTRO_SEEN_KEY, '1');
  } catch {
    /* egal – dann eben beim nächsten Mal noch einmal */
  }
}

export function IntroScreen({ onDone }: { onDone: () => void }) {
  const [index, setIndex] = useState(0);
  // Oli winkt zur Begrüßung und beim Abschied
  const [wave, setWave] = useState(1);
  const last = index === INTRO_LINES.length - 1;

  const finish = useCallback(() => {
    markIntroSeen();
    onDone();
  }, [onDone]);

  const next = useCallback(() => {
    if (last) {
      finish();
      return;
    }
    const n = index + 1;
    setIndex(n);
    if (n === INTRO_LINES.length - 1) setWave((w) => w + 1);
  }, [index, last, finish]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowRight') {
        e.preventDefault();
        next();
      } else if (e.code === 'Escape') finish();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, finish]);

  return (
    <div class="intro-layer" onClick={next}>
      <div class="intro-stage">
        <div class="intro-figure pop-in">
          <Preview3D appearance={LOOKS.oli} angle={0} wave={wave} className="intro-canvas" />
        </div>
        <div class="intro-bubble pop-in" key={index}>
          <span class="dialog-title">{INTRO_SPEAKER}</span>
          <p class="dialog-text">{INTRO_LINES[index]}</p>
          <div class="intro-footer">
            <span class="intro-dots" aria-hidden="true">
              {INTRO_LINES.map((_, i) => (
                <span key={i} class={`intro-dot ${i === index ? 'active' : ''}`} />
              ))}
            </span>
            <button class="btn primary small" onClick={(e) => (e.stopPropagation(), next())}>
              {last ? 'Los geht’s! 🌸' : 'Weiter ▸'}
            </button>
          </div>
        </div>
      </div>
      {!last && (
        <button class="btn ghost small intro-skip" onClick={(e) => (e.stopPropagation(), finish())}>
          Überspringen
        </button>
      )}
    </div>
  );
}
