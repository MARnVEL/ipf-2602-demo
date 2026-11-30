"use strict";
/* Pantalla A MANO: abrir y cerrar cada compuerta. Solo funciona con el horno PARADO (Estado 0). */
window.IPF = window.IPF || {};
IPF.pantallas = IPF.pantallas || {};

IPF.pantallas.amano = (function () {
  const { box, vis, COLOR } = IPF.ui;
  const R = {};
  let S;

  function build(H) {
    const C = IPF.control.C;
    S = box(H, 'scr', 0, 0, 800, 480);
    R.info0 = box(S, 'mtext', 8, 66, 784, 38, `Tocar ABRIR o CERRAR. La compuerta queda así. Con ${C.SpCerrar} °C o más, no abre.`, 'Visible si "HMI".Estado = 0');
    R.info0.style.cssText += ';background:#fff;border:2px solid #8f959b;font-size:16px';
    R.infoX = box(S, 'mtext', 8, 66, 784, 38, 'Ahora no se puede mover a mano. Solo funciona con el horno PARADO.', 'Visible si "HMI".Estado de 1 a 5');
    R.infoX.style.cssText += `;background:${COLOR.amarillo};border:2px solid #000`;

    R.t = [];
    for (let i = 0; i < 6; i++) {
      const n = i + 1, x = 8 + (i % 3) * 264, y = 110 + Math.floor(i / 3) * 156;
      const t = box(S, 'tile', x, y, 256, 150);
      const o = {};
      box(t, 'thead', 0, 0, 252, 28, `<span>COMPUERTA ${n}</span>`);
      o.temp = box(t, 'temp', 4, 32, 124, 38, '', `"Temperaturas".Valor[${n}]. Visible si "Temperaturas".Falla[${n}] = 0`);
      o.temp.style.cssText += ';font-size:28px;line-height:38px';
      o.sinl = box(t, 'sinl', 8, 34, 116, 34, 'NO MIDE', `Visible si "Temperaturas".Falla[${n}] = 1`);
      o.sinl.style.fontSize = '16px';
      o.pill = box(t, 'pill', 132, 35, 112, 32, '', `Compuerta${n}_Abierta`);
      o.pill.style.fontSize = '17px';
      o.ab = box(t, 'bigb', 8, 76, 114, 66, '<span style="font-size:22px">ABRIR</span>', `Press: SetBitWhileKeyPressed "HMI".ManAbre[${n}]. Visible si "HMI".Estado = 0`);
      o.ab.style.background = COLOR.verde;
      o.ab.dataset.mom = `hmi.ManAbre.${i}`;
      o.ce = box(t, 'bigb', 130, 76, 114, 66, '<span style="font-size:22px">CERRAR</span>', `Press: SetBitWhileKeyPressed "HMI".ManCierra[${n}]. Visible si "HMI".Estado = 0`);
      o.ce.style.background = COLOR.gris;
      o.ce.dataset.mom = `hmi.ManCierra.${i}`;
      R.t.push(o);
    }
  }

  function paint(ctx) {
    const { plc, local } = ctx;
    S.classList.toggle('on', local.pantalla === 'mano');
    if (local.pantalla !== 'mano') return;
    const e = plc.estado;
    vis(R.info0, e === 0); vis(R.infoX, e !== 0);
    for (let i = 0; i < 6; i++) {
      const o = R.t[i], f = plc.falla[i], ab = IPF.proceso.abierta(i);
      o.temp.innerHTML = Math.round(plc.valor[i]) + '<small> °C</small>';
      vis(o.temp, !f); vis(o.sinl, f);
      o.pill.textContent = ab ? 'ABIERTA' : 'CERRADA';
      o.pill.style.background = ab ? COLOR.verde : COLOR.gris;
      vis(o.ab, e === 0); vis(o.ce, e === 0);
    }
  }

  return { build, paint };
})();
