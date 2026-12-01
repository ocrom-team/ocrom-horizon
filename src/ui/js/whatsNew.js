import { el } from './util.js';
import { icon } from './icons.js';
import { t } from './i18n.js';
import { openPopup, closePopup } from './popup.js';

// Update this edition and its translated highlights when a release ships.
const edition = '1.52.0';
const storageKey = 'ocrom.horizon.whatsNew';

export function showWhatsNew() {
  const card = openPopup({
    key: 'whats-new', align: 'right',
    onClose: () => { try { localStorage.setItem(storageKey, edition); } catch { /* Storage may be unavailable. */ } },
    render: (surface) => {
      surface.classList.add('whatsNew');
      surface.setAttribute('role', 'region');
      surface.setAttribute('aria-label', t('whatsNew.title'));
      surface.append(
        el('div', { class: 'whatsNewTop' }, [
          el('span', { class: 'whatsNewEyebrow', text: `OCROM HORIZON  ·  ${edition}` }),
          el('button', { class: 'whatsNewClose', type: 'button', 'aria-label': t('action.close'), html: icon('close'), onclick: closePopup }),
        ]),
        el('div', { class: 'whatsNewMark' }, [el('img', { src: 'horizon://assets/ocrom-browser-mark.svg', alt: '' })]),
        el('h2', { class: 'whatsNewTitle', text: t('whatsNew.title') }),
        el('p', { class: 'whatsNewIntro', text: t('whatsNew.intro') }),
        el('div', { class: 'whatsNewList' }, ['identity', 'appearance', 'store'].map((key) =>
          el('div', { class: 'whatsNewFeature' }, [
            el('span', { class: 'whatsNewDot', 'aria-hidden': 'true' }),
            el('div', {}, [el('strong', { text: t(`whatsNew.${key}Title`) }), el('p', { text: t(`whatsNew.${key}Description`) })]),
          ]))),
        el('button', { class: 'button primary whatsNewDone', type: 'button', text: t('whatsNew.done'), onclick: closePopup }),
      );
    },
  });
  return card;
}

export function showWhatsNewIfNeeded() {
  try { if (localStorage.getItem(storageKey) === edition) return; } catch { return; }
  showWhatsNew();
}
