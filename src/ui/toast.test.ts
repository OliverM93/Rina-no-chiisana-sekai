import { describe, expect, it } from 'vitest';
import { hideToast, showToast, ui } from './store';

describe('Hinweise oben (Toasts)', () => {
  it('ein nebensächlicher Hinweis wartet, bis der wichtige weg ist – und wird von einem neuen wichtigen zurückgestellt', () => {
    ui.set({ toast: null });
    showToast('Neues Rezept!');
    showToast('📓 Neu im Japanisch-Notizbuch: ドキドキ (doki doki)', undefined, true);
    expect(ui.state.toast?.text).toBe('Neues Rezept!');
    hideToast();
    expect(ui.state.toast?.text).toContain('ドキドキ');
    showToast('Ein Herz mehr!');
    expect(ui.state.toast?.text).toBe('Ein Herz mehr!');
    hideToast();
    expect(ui.state.toast?.text).toContain('ドキドキ');
    hideToast();
    expect(ui.state.toast).toBeNull();
  });
});
