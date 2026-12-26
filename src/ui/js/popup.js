import { el } from './util.js';
import { icon } from './icons.js';
import { t } from './i18n.js';

let host = null;
let shell = null;
let closeHandler = null;
let card = null;
let currentKey = '';
let cardObserver = null;

function report() {
  if (!shell) return;
  const base = shell.offsetHeight;
  const extra = card ? card.offsetHeight : 0;
  window.horizon.layout.setChromeHeight(base);
  window.horizon.layout.setPopupBottom(extra ? base + extra : 0);
}

export function bindShell(node) {
  shell = node;
  host = document.getElementById('popup');
  new ResizeObserver(() => report()).observe(shell);
  window.addEventListener('resize', () => report());
}

export function isOpen(key = '') {
  return Boolean(card) && (!key || key === currentKey);
}

export function closePopup() {
  if (!card) return;
  closeHandler?.();
  closeHandler = null;
  cardObserver?.disconnect();
  cardObserver = null;
  card.remove();
  card = null;
  currentKey = '';
  host.hidden = true;
  report();
}

/** Opens a surface directly beneath the toolbar. `render` receives its host node. */
export function openPopup({ key = '', align = 'stretch', x, y, onClose, render }) {
  if (card && currentKey === key) {
    closePopup();
    return null;
  }
  closePopup();

  host.hidden = false;
  card = el('div', {
    class: align === 'right' ? 'popupCard menuCard' : align === 'left' ? 'popupCard menuCard menuCardLeft' : align === 'center' ? 'popupCard paletteCard' : 'popupCard',
  });
  if (typeof x === 'number' && typeof y === 'number') {
    const maxLeft = Math.max(8, window.innerWidth - 280);
    card.style.position = 'fixed';
    card.style.left = `${Math.max(8, Math.min(x, maxLeft))}px`;
    card.style.top = `${Math.max(8, Math.min(y, Math.max(8, window.innerHeight - 120)))}px`;
    card.style.marginLeft = '0';
    card.style.marginRight = '0';
  }
  host.append(card);
  currentKey = key;
  closeHandler = typeof onClose === 'function' ? onClose : null;
  render(card);
  cardObserver = new ResizeObserver(() => report());
  cardObserver.observe(card);
  report();
  return card;
}

export function popupNode() {
  return card;
}

export function section(labelKey) {
  return el('div', { class: 'popupSection', text: t(labelKey) });
}

export function row({ iconName, iconHtml, iconNode, title, subtitle, aside, selected, onSelect, trailing }) {
  const button = el('button', { class: `row${selected ? ' rowSelected' : ''}`, type: 'button' });
  button.addEventListener('click', () => onSelect?.(button));
  if (iconNode) button.append(el('span', { class: 'rowIcon' }, [iconNode]));
  else if (iconHtml) button.append(el('span', { class: 'rowIcon', html: iconHtml }));
  else if (iconName) button.append(el('span', { class: 'rowIcon', html: icon(iconName) }));
  button.append(
    el('span', { class: 'rowBody' }, [
      el('span', { class: 'rowTitle', text: title }),
      subtitle ? el('span', { class: 'rowSub', text: subtitle }) : null,
    ]),
  );
  if (aside) button.append(el('span', { class: 'rowAside', text: aside }));
  if (trailing) button.append(...[].concat(trailing));
  return button;
}

export function separator() {
  return el('div', { class: 'separator' });
}

export function empty(message) {
  return el('div', { class: 'emptyState', text: message });
}
