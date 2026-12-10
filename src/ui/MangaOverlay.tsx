/**
 * Manga-Momente über dem ganzen Bildschirm (reine Deko, lassen Klicks durch):
 * - Manga-Panel beim Herz-Aufstieg: schräges Bild mit Rasterton, Porträt und großem Kana-Schriftzug
 * - Folgen-Titelkarte wie im Anime beim Einzug: „Folge 3 · 第3話 – Oli zieht ein“
 */
import { useEffect, useState } from 'preact/hooks';
import { LAUTE } from '../data/japanisch';
import type { Episode, MangaPanel } from '../data/manga';
import type { Session } from '../game/session';

/** So lange steht das Panel (ms) */
const PANEL_MS = 2300;
/** So lange steht die Folgen-Karte (ms) */
const EPISODE_MS = 3600;

export function MangaOverlay({ session }: { session: Session }) {
  const [panel, setPanel] = useState<(MangaPanel & { key: number; img: string | null }) | null>(null);
  const [episode, setEpisode] = useState<(Episode & { key: number }) | null>(null);

  useEffect(() => {
    let timer = 0;
    const off = session.bus.on('manga:panel', (p) => {
      window.clearTimeout(timer);
      setPanel({ ...p, key: Date.now(), img: session.portrait(p.who, p.mood) });
      timer = window.setTimeout(() => setPanel(null), PANEL_MS);
    });
    return () => {
      off();
      window.clearTimeout(timer);
    };
  }, [session]);

  useEffect(() => {
    let timer = 0;
    const off = session.bus.on('manga:folge', (e) => {
      window.clearTimeout(timer);
      setEpisode({ ...e, key: Date.now() });
      timer = window.setTimeout(() => setEpisode(null), EPISODE_MS);
    });
    return () => {
      off();
      window.clearTimeout(timer);
    };
  }, [session]);

  return (
    <>
      {panel && (
        <div key={panel.key} class="manga-panel" aria-hidden="true">
          <div class="manga-panel-frame">
            <div class="manga-panel-tone" />
            <div class="manga-panel-lines" />
            {panel.img && <img class="manga-panel-face" src={panel.img} alt="" draggable={false} />}
            <div class="manga-panel-laut" style={{ color: LAUTE[panel.laut].color }}>
              {LAUTE[panel.laut].kana}
            </div>
            <div class="manga-panel-caption">♥ {panel.caption}</div>
          </div>
        </div>
      )}
      {episode && (
        <div key={episode.key} class="manga-episode" aria-hidden="true">
          <div class="manga-episode-card">
            <div class="manga-episode-nr">
              Folge {episode.nr} <span class="manga-episode-jp">第{episode.nr}話</span>
            </div>
            <div class="manga-episode-title">{episode.title}</div>
            <div class="manga-episode-show">りなの ちいさな せかい</div>
          </div>
        </div>
      )}
    </>
  );
}
