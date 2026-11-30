"use strict";
/* Plantilla común a HORNO, A MANO, GASES y PROBLEMAS: cabecera con el estado y barra de abajo. */
window.IPF = window.IPF || {};
IPF.pantallas = IPF.pantallas || {};

IPF.pantallas.plantilla = (function () {
  const { box, img, vis, ICON, COLOR } = IPF.ui;
  const R = {};

  /* Texto y color del cartel según "HMI".Estado (0 a 5). */
  const BANNER = [
    ['PARADO', COLOR.gris],
    ['QUEMA TERMINADA · HORNO CERRADO', COLOR.azulgris],
    ['TRABAJANDO EN AUTOMÁTICO', COLOR.verde],
    ['ENFRIANDO · HORNO CERRADO', COLOR.azul],
    ['EMERGENCIA · COMPUERTAS CERRADAS', COLOR.rojo],
    ['EMERGENCIA · LISTO PARA REARMAR', COLOR.rojo]
  ];

  const NAV = [
    ['horno', 8, ICON.horno, 'HORNO'],
    ['mano', 206, ICON.mano, 'A MANO'],
    ['gases', 404, ICON.gases, 'GASES'],
    ['prob', 602, ICON.warn, 'PROBLEMAS']
  ];

  function build(H, ctx) {
    R.fondo = box(H, '', 0, 0, 800, 60);
    R.fondo.style.background = COLOR.oscuro;
    R.banner = box(H, 'banner', 70, 0, 660, 60, '',
      'Campo de E/S simbólico: texto por "HMI".Estado. Color de fondo por "HMI".Estado (4 = parpadea)');
    R.escudo = img(H, 'img/IPF_escudo_60x52.png', 5, 4, 60, 52, 'Escudo del IPF');
    R.bandera = img(H, 'img/Formosa_bandera_60x33.png', 735, 14, 60, 33, 'Bandera de Formosa');

    R.nav = {};
    for (const [k, x, ic, tx] of NAV) {
      const tag = k === 'prob'
        ? 'Click: ActivateScreen "Problemas". Apariencia: "HMI".HayAviso = 1 → amarillo, parpadea'
        : `Click: ActivateScreen "${tx}"`;
      const b = box(H, 'navb', x, 428, 190, 46, ic + `<span>${tx}</span>`, tag);
      b.setAttribute('role', 'button');
      b.addEventListener('click', () => { ctx.local.pantalla = k; });
      R.nav[k] = b;
    }
  }

  function paint(ctx) {
    const { plc, local } = ctx;
    const p = local.pantalla, tpl = p !== 'pres', e = plc.estado;
    for (const el of [R.fondo, R.banner, R.escudo, R.bandera]) vis(el, tpl);
    for (const k in R.nav) { vis(R.nav[k], tpl); R.nav[k].classList.toggle('act', k === p); }

    R.banner.textContent = BANNER[e][0];
    R.banner.style.background = BANNER[e][1];
    R.banner.classList.toggle('flash', e === 4);

    const avisar = plc.hayAviso && p !== 'prob';
    R.nav.prob.style.background = avisar ? COLOR.amarillo : '';
    R.nav.prob.classList.toggle('flash', avisar);
  }

  return { build, paint };
})();
