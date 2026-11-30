"use strict";
/* Utilidades compartidas: crear objetos en la pantalla del panel, íconos y colores. */
window.IPF = window.IPF || {};

IPF.ui = (function () {
  const COLOR = {
    verde: '#1e7d32', gris: '#5f6368', azulgris: '#37597a', azul: '#1565c0',
    rojo: '#c62828', amarillo: '#f9c80e', oscuro: '#3c4043', claro: '#eceeef'
  };

  const ICON = {
    horno: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M2 21h20M4 21v-7a8 8 0 0 1 16 0v7"/><path d="M9 21v-4h6v4"/></svg>',
    mano: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 12V5.5a1.5 1.5 0 0 1 3 0V11M11 11V4a1.5 1.5 0 0 1 3 0v7M14 11V5.5a1.5 1.5 0 0 1 3 0V12M17 12V9a1.5 1.5 0 0 1 3 0v5a7 7 0 0 1-7 7h-1.5a6 6 0 0 1-5-2.7L3.6 14.5a1.6 1.6 0 0 1 2.6-1.8L8 15"/></svg>',
    gases: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 20V9h4v11M8 20h12"/><path d="M6 6c0-2 2-2 2-4M11 9c1.5-1 3-1 4 0s2.5 1 4 0M11 13c1.5-1 3-1 4 0s2.5 1 4 0"/></svg>',
    warn: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M12 3 1.8 21h20.4z"/><path d="M12 10v5M12 17.6v.4"/></svg>',
    fuego: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c.8 3.6 6 6.2 6 12a6 6 0 0 1-12 0c0-3 1.7-5 3-6.2.2 2 1 3.2 2.3 3.6C11 7.5 10.8 5 12 2z"/></svg>',
    play: '<svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor"><path d="M6 3l15 9-15 9z"/></svg>',
    stop: '<svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="18" height="18" rx="2"/></svg>',
    rearm: '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 3v5h-5"/></svg>',
    frio: '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 2 3-2M9 20l3-2 3 2"/></svg>',
    ok: '<svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m7 12.5 3.2 3.2L17 9"/></svg>'
  };

  /* Crea un objeto en coordenadas de WinCC (px de la pantalla de 800 × 480). */
  function box(parent, cls, x, y, w, h, html, tag) {
    const e = document.createElement('div');
    e.className = cls;
    e.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
    if (html) e.innerHTML = html;
    if (tag) { e.title = tag; e.dataset.tag = '1'; }
    parent.appendChild(e);
    return e;
  }

  function img(parent, src, x, y, w, h, alt) {
    const e = document.createElement('img');
    e.src = src; e.alt = alt || ''; e.width = w; e.height = h; e.draggable = false;
    e.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
    parent.appendChild(e);
    return e;
  }

  const vis = (e, on) => e.classList.toggle('hidden', !on);

  /* Hora del reloj simulado: arranca a las 08:00:00. */
  const BASE_HORA = 8 * 3600 * 1000;
  function hhmmss(ms) {
    const s = Math.floor((BASE_HORA + ms) / 1000);
    return [(s / 3600 | 0) % 24, (s / 60 | 0) % 60, s % 60].map(v => String(v).padStart(2, '0')).join(':');
  }

  return { COLOR, ICON, box, img, vis, hhmmss };
})();
