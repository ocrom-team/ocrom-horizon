import { el, clear } from './util.js';
import { icon } from './icons.js';
import { t } from './i18n.js';

let modal = null;
let surface = null;
let content = null;
let onCloseHandler = null;

function nodes() {
  modal = document.getElementById('modal');
  surface = document.getElementById('modalSurface');
  content = document.getElementById('modalContent');
}

function ensureContent() {
  if (!content || !content.id) {
    content = el('div', { class: 'modalContent', id: 'modalContent' });
  }
  return content;
}

function activateItem(item, sidebar, nav) {
  for (const node of sidebar?.children ?? []) node.classList.remove('active');
  const index = nav.indexOf(item);
  if (sidebar?.children[index]) sidebar.children[index].classList.add('active');
  const target = ensureContent();
  clear(target);
  target.append(item.render());
}

/**
 * Full surface overlay. `nav` items each provide their own render function,
 * which lets every panel stay independent of the modal shell.
 */
export function openModal({ title, iconName = 'shield', nav = [], activeId, onClose }) {
  nodes();
  if (!modal || !surface) return;

  onCloseHandler?.();
  onCloseHandler = null;
  clear(surface);
  content = ensureContent();
  onCloseHandler = onClose ?? null;

  const bar = el('div', { class: 'modalBar' }, [
    el('span', { class: 'rowIcon', html: icon(iconName) }),
    el('div', { class: 'modalTitle', text: title }),
    el('button', {
      class: 'iconButton',
      type: 'button',
      html: icon('close'),
      title: t('action.close'),
      'aria-label': t('action.close'),
      onclick: () => closeModal(),
    }),
  ]);

  const body = el('div', { class: 'modalBody' });
  let sidebar = null;

  if (nav.length > 1) {
    sidebar = el('nav', { class: 'modalNav' });
    nav.forEach((item) => {
      const button = el('button', { class: 'navItem', type: 'button' }, [
        el('span', { html: icon(item.icon ?? 'gear') }),
        el('span', { text: t(item.labelKey) }),
      ]);
      button.addEventListener('click', () => activateItem(item, sidebar, nav));
      sidebar.append(button);
    });
    body.append(sidebar);
  } else {
    body.classList.add('modalBodySingle');
  }

  body.append(content);
  surface.append(bar, body);
  if (!modal.open) modal.showModal();
  window.horizon.layout.setFullscreen(true);
  if (nav.length) {
    const target = (activeId && nav.find((item) => item.id === activeId)) || nav[0];
    activateItem(target, sidebar, nav);
  }
}

export function closeModal() {
  nodes();
  if (!modal) return;
  const handler = onCloseHandler;
  onCloseHandler = null;
  window.horizon.layout.setFullscreen(false);
  if (modal.open) modal.close();
  if (surface) {
    clear(surface);
    content = el('div', { class: 'modalContent', id: 'modalContent' });
    surface.append(content);
  }
  handler?.();
}

export function isModalOpen() {
  nodes();
  return Boolean(modal?.open);
}

/**
 * Lightweight Electron-safe replacement for window.prompt().
 */
export function promptDialog({
  title = '',
  message = '',
  defaultValue = '',
  placeholder = '',
  confirmLabel,
  cancelLabel,
  choices = null,
} = {}) {
  return new Promise((resolve) => {
    const wasFullscreen = isModalOpen();
    if (!wasFullscreen) window.horizon?.layout?.setFullscreen?.(true);

    const dialog = el('dialog', { class: 'miniDialog' });
    const input = choices
      ? el('select', { class: 'selectInput', style: { width: '100%' } }, choices.map((c) => {
        const opt = el('option', { value: c.value, text: c.label });
        if (c.value === defaultValue) opt.selected = true;
        return opt;
      }))
      : el('input', {
        class: 'textInput',
        type: 'text',
        value: defaultValue ?? '',
        placeholder,
        style: { width: '100%' },
      });

    let settled = false;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      if (dialog.open) dialog.close();
      dialog.remove();
      if (!wasFullscreen && !isModalOpen()) window.horizon?.layout?.setFullscreen?.(false);
      resolve(value);
    };

    const form = el('form', { class: 'miniDialogCard' }, [
      title ? el('h3', { class: 'miniDialogTitle', text: title }) : null,
      message ? el('p', { class: 'miniDialogMessage', text: message }) : null,
      input,
      el('div', { class: 'actionRow', style: { justifyContent: 'flex-end', marginTop: '14px' } }, [
        el('button', {
          class: 'button',
          type: 'button',
          text: cancelLabel || t('action.cancel'),
          onclick: () => finish(null),
        }),
        el('button', {
          class: 'button primary',
          type: 'submit',
          text: confirmLabel || t('action.ok') || 'OK',
        }),
      ]),
    ]);

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      finish(input.value);
    });
    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      finish(null);
    });

    dialog.append(form);
    document.body.append(dialog);
    dialog.showModal();
    input.focus();
    if (!choices && input.select) input.select();
  });
}

/**
 * Lightweight Electron-safe replacement for window.confirm().
 */
export function confirmDialog({
  title = '',
  message = '',
  confirmLabel,
  cancelLabel,
  danger = true,
} = {}) {
  return new Promise((resolve) => {
    const wasFullscreen = isModalOpen();
    if (!wasFullscreen) window.horizon?.layout?.setFullscreen?.(true);

    const dialog = el('dialog', { class: 'miniDialog' });
    let settled = false;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      if (dialog.open) dialog.close();
      dialog.remove();
      if (!wasFullscreen && !isModalOpen()) window.horizon?.layout?.setFullscreen?.(false);
      resolve(value);
    };

    const card = el('div', { class: 'miniDialogCard' }, [
      title ? el('h3', { class: 'miniDialogTitle', text: title }) : null,
      message ? el('p', { class: 'miniDialogMessage', text: message }) : null,
      el('div', { class: 'actionRow', style: { justifyContent: 'flex-end', marginTop: '14px' } }, [
        el('button', {
          class: 'button',
          type: 'button',
          text: cancelLabel || t('action.cancel'),
          onclick: () => finish(false),
        }),
        el('button', {
          class: `button ${danger ? 'danger' : 'primary'}`,
          type: 'button',
          text: confirmLabel || t('action.confirm') || t('action.remove'),
          onclick: () => finish(true),
        }),
      ]),
    ]);

    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      finish(false);
    });

    dialog.append(card);
    document.body.append(dialog);
    dialog.showModal();
  });
}