"use strict";
/* Los 23 avisos del panel (clase Warnings: aparecen mientras dura la causa y se van solos). */
window.IPF = window.IPF || {};

IPF.avisos = (function () {
  const LISTA = [];
  const add = (id, palabra, bit, q, h, rojo) => LISTA.push({ id, palabra, bit, q, h, rojo: !!rojo });

  add(1, 'A', 0, 'PARADA DE EMERGENCIA APRETADA', 'Girar el hongo rojo para soltarlo y tocar REARMAR.', true);
  add(2, 'A', 1, 'FALTA AIRE COMPRIMIDO', 'Revisar compresor y mangueras y tocar REARMAR.', true);
  add(3, 'A', 2, 'FORNALHA FRÍA (menos de 800 °C)', 'CARGAR LEÑA.');
  add(4, 'A', 3, 'SENSOR DE LA FORNALHA NO MIDE', 'Avisar al encargado.');
  for (let n = 1; n <= 6; n++) add(4 + n, 'A', 3 + n, `SENSOR DEL SECTOR ${n} NO MIDE`, `La compuerta ${n} queda cerrada. Avisar al encargado.`);
  for (let n = 1; n <= 6; n++) add(10 + n, 'A', 9 + n, `COMPUERTA ${n} NO ABRE`, 'Revisar si está trabada o si falta aire.');
  for (let n = 1; n <= 6; n++) add(16 + n, 'B', n - 1, `COMPUERTA ${n} NO CIERRA`, 'Entra aire al horno: avisar al encargado.', true);
  add(23, 'B', 6, 'SIN COMUNICACIÓN CON EL ANALIZADOR DE GASES', 'Revisar cable de red y alimentación del analizador. El horno sigue funcionando.');

  const desde = {};   // id → momento en que apareció

  function reset() { for (const k in desde) delete desde[k]; }

  /* Devuelve los avisos activos, el más nuevo arriba (como la vista de avisos de WinCC). */
  function activos(plc, reloj) {
    const act = LISTA.filter(a => ((a.palabra === 'A' ? plc.avisosA : plc.avisosB) >> a.bit) & 1);
    const vivos = new Set(act.map(a => a.id));
    for (const k in desde) if (!vivos.has(+k)) delete desde[k];
    for (const a of act) if (!(a.id in desde)) desde[a.id] = reloj;
    return act.map(a => Object.assign({ desde: desde[a.id] }, a))
      .sort((x, y) => y.desde - x.desde || x.id - y.id);
  }

  return { LISTA, reset, activos };
})();
