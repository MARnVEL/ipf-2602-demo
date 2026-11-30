"use strict";
/* Pantalla GASES: CO y CH4 en la chimenea. Solo informa: no mueve compuertas. */
window.IPF = window.IPF || {};
IPF.pantallas = IPF.pantallas || {};

IPF.pantallas.gases = (function () {
  const { box, vis, COLOR } = IPF.ui;
  const R = {};
  let S;

  const ESTADO = [
    ['ANALIZADOR DE GASES NO DISPONIBLE', COLOR.gris],
    ['SIN COMUNICACIÓN CON EL ANALIZADOR', COLOR.rojo],
    ['ANALIZADOR DE GASES CONECTADO', COLOR.verde]
  ];

  function mosaico(x, titulo, tag) {
    const o = {};
    box(S, 'tile', x, 68, 384, 200);
    box(S, 'thead', x + 2, 70, 380, 36, `<span style="font-size:18px">${titulo}</span>`);
    o.val = box(S, 'gval', x + 32, 147, 220, 80, '', `Campo de E/S ${tag}, formato 9999`);
    box(S, 'gunit', x + 258, 167, 90, 40, 'ppm');
    o.nd = box(S, 'gover', x + 16, 120, 352, 134, 'NO DISPONIBLE', 'Visible si "Gases".EstadoGases = 0');
    o.nd.style.cssText += `;background:#eceeef;color:${COLOR.gris};border:2px solid #8f959b;font-size:28px`;
    o.sd = box(S, 'gover', x + 16, 120, 352, 134, 'SIN DATO', 'Visible si "Gases".EstadoGases = 1');
    o.sd.style.cssText += `;background:${COLOR.amarillo};color:#000;border:2px solid #000;font-size:32px`;
    return o;
  }

  function build(H) {
    S = box(H, 'scr', 0, 0, 800, 480);
    R.co = mosaico(8, 'CO · MONÓXIDO DE CARBONO', '"Gases".CO_ppm');
    R.ch4 = mosaico(408, 'CH4 · METANO', '"Gases".CH4_ppm');
    R.estado = box(S, 'gstate', 8, 278, 784, 56, '', 'Campo de E/S simbólico por "Gases".EstadoGases (0 gris, 1 rojo, 2 verde)');
    box(S, 'gnote', 8, 344, 784, 70, '<span>El analizador de gases solo informa.<br>No abre ni cierra compuertas.</span>');
  }

  function paint(ctx) {
    const { plc, local } = ctx;
    S.classList.toggle('on', local.pantalla === 'gases');
    if (local.pantalla !== 'gases') return;
    const g = plc.estadoGases;
    R.co.val.textContent = Math.round(plc.CO);
    R.ch4.val.textContent = Math.round(plc.CH4);
    for (const o of [R.co, R.ch4]) { vis(o.nd, g === 0); vis(o.sd, g === 1); }
    R.estado.textContent = ESTADO[g][0];
    R.estado.style.background = ESTADO[g][1];
  }

  return { build, paint };
})();
