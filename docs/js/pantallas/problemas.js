"use strict";
/* Pantalla PROBLEMAS: los avisos activos, cada uno con qué hacer. Desde acá también se rearma. */
window.IPF = window.IPF || {};
IPF.pantallas = IPF.pantallas || {};

IPF.pantallas.problemas = (function () {
  const { box, vis, ICON, COLOR, hhmmss } = IPF.ui;
  const R = {};
  let S, ultima = '';

  function build(H) {
    S = box(H, 'scr', 0, 0, 800, 480);
    R.lista = box(S, 'alist', 8, 66, 784, 300, '', 'Vista de avisos: los avisos HMI activos, el más nuevo arriba');
    R.ok = box(S, 'okbig', 8, 66, 784, 300, `<span style="color:${COLOR.verde}">${ICON.ok}</span><span>TODO BIEN</span>`, 'Visible si "HMI".HayAviso = 0');
    R.rea = box(S, 'bigb', 560, 370, 232, 52, ICON.rearm.replace(/34/g, '26') + '<span style="font-size:22px">REARMAR</span>', 'Press: SetBitWhileKeyPressed "HMI".Rearme. Visible si "HMI".Estado = 5');
    R.rea.style.cssText += `;background:${COLOR.amarillo};color:#000`;
    R.rea.dataset.mom = 'hmi.Rearme';
    R.tx = box(S, 'mtext', 8, 370, 540, 52, '', 'Visible si "HMI".Estado de 4 a 5');
    R.tx.style.fontSize = '16px';
  }

  function paint(ctx) {
    const { plc, local, reloj } = ctx;
    const L = IPF.avisos.activos(plc, reloj);   // se llama siempre para registrar la hora de cada aviso
    S.classList.toggle('on', local.pantalla === 'prob');
    if (local.pantalla !== 'prob') return;
    const e = plc.estado;

    const html = L.map(a =>
      `<div class="arow ${a.rojo ? 'red' : ''}"><div class="ic">${hhmmss(a.desde)}<br>N.º ${a.id}</div>` +
      `<div class="q">${a.q}</div><div class="h">→ ${a.h}</div></div>`).join('');
    if (html !== ultima) { R.lista.innerHTML = html; ultima = html; }

    vis(R.ok, !plc.hayAviso); vis(R.lista, plc.hayAviso);
    vis(R.rea, e === 5); vis(R.tx, e >= 4);
    R.tx.textContent = e === 5 ? 'Problema resuelto: tocar REARMAR →' : 'Mientras haya EMERGENCIA no se puede rearmar.';
    R.tx.style.color = e === 4 ? COLOR.rojo : '#1d1d1d';
  }

  return { build, paint };
})();
