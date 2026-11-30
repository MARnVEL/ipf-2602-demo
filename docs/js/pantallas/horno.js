"use strict";
/* Pantalla HORNO: todo lo necesario para conducir una hornada. */
window.IPF = window.IPF || {};
IPF.pantallas = IPF.pantallas || {};

IPF.pantallas.horno = (function () {
  const { box, vis, ICON, COLOR } = IPF.ui;
  const BARMAX = 700, BARMAX_F = 1200;
  const R = {};
  let S;

  function build(H, ctx) {
    const C = IPF.control.C;
    S = box(H, 'scr', 0, 0, 800, 480);

    /* Seis mosaicos de compuerta, en dos filas de tres. */
    R.tile = [];
    for (let i = 0; i < 6; i++) {
      const n = i + 1, x = 8 + (i % 3) * 184, y = 68 + Math.floor(i / 3) * 178;
      const t = box(S, 'tile', x, y, 176, 170);
      const o = {};
      box(t, 'thead', 0, 0, 172, 28, `<span>COMPUERTA ${n}</span>`);
      o.temp = box(t, 'temp', 0, 30, 172, 46, '', `Campo de E/S "Temperaturas".Valor[${n}]. Visible si "Temperaturas".Falla[${n}] = 0`);
      o.sinl = box(t, 'sinl', 8, 33, 156, 40, 'NO MIDE', `Visible si "Temperaturas".Falla[${n}] = 1`);
      o.bar = box(t, 'bar', 10, 80, 152, 14, '', `Barra "Temperaturas".Valor[${n}], 0 a ${BARMAX} °C. Franja verde: ${C.SpAbrir} a ${C.SpCerrar} °C`);
      box(o.bar, 'band', 152 * C.SpAbrir / BARMAX, 0, 152 * (C.SpCerrar - C.SpAbrir) / BARMAX, 14);
      o.fill = box(o.bar, 'fill', 0, 3, 0, 6);
      o.pill = box(t, 'pill', 18, 100, 136, 30, '', `Compuerta${n}_Abierta: lo que dice el sensor, no la orden del PLC`);
      o.wA = box(t, 'warn', 8, 136, 156, 28, '<span>NO ABRE</span>', `Visible si "HMI".NoAbre[${n}] = 1`);
      o.wC = box(t, 'warn', 8, 136, 156, 28, '<span>NO CIERRA</span>', `Visible si "HMI".NoCierra[${n}] = 1`);
      R.tile.push(o);
    }

    /* Fornalha. */
    const F = box(S, 'tile', 560, 68, 232, 134);
    R.forn = {};
    box(F, 'thead', 0, 0, 228, 28, ICON.fuego + '<span>FORNALHA</span>');
    R.forn.temp = box(F, 'temp', 0, 30, 228, 46, '', 'Campo de E/S "Temperaturas".Valor[7]. Visible si "Temperaturas".Falla[7] = 0');
    R.forn.sinl = box(F, 'sinl', 10, 33, 208, 40, 'NO MIDE', 'Visible si "Temperaturas".Falla[7] = 1');
    R.forn.bar = box(F, 'bar', 12, 80, 204, 14, '', `Barra "Temperaturas".Valor[7], 0 a ${BARMAX_F} °C. Franja verde: desde ${C.SpFornalha} °C`);
    box(R.forn.bar, 'band', 204 * C.SpFornalha / BARMAX_F, 0, 204 * (1 - C.SpFornalha / BARMAX_F), 14);
    R.forn.fill = box(R.forn.bar, 'fill', 0, 3, 0, 6);
    R.forn.warn = box(F, 'warn', 8, 100, 212, 28, '<span>CARGAR LEÑA</span>', 'Visible si "HMI".FornalhaBaja = 1');

    /* Lugar A: INICIAR / PARAR / cartel de emergencia / REARMAR. Se ve uno solo, según el Estado. */
    R.bIni = box(S, 'bigb', 560, 210, 232, 104, ICON.play + '<span>INICIAR</span>', 'Press: SetBitWhileKeyPressed "HMI".Marcha. Visible si "HMI".Estado de 0 a 1');
    R.bIni.style.background = COLOR.verde;
    R.bIni.dataset.mom = 'hmi.Marcha';
    R.bPar = box(S, 'bigb', 560, 210, 232, 104, ICON.stop + '<span>PARAR</span>', 'Press: SetBitWhileKeyPressed "HMI".Parada. Visible si "HMI".Estado de 2 a 3');
    R.bPar.style.background = COLOR.rojo;
    R.bPar.dataset.mom = 'hmi.Parada';
    R.bRea = box(S, 'bigb', 560, 210, 232, 104, ICON.rearm + '<span>REARMAR</span>', 'Press: SetBitWhileKeyPressed "HMI".Rearme. Visible si "HMI".Estado = 5');
    R.bRea.style.cssText += `;background:${COLOR.amarillo};color:#000`;
    R.bRea.dataset.mom = 'hmi.Rearme';
    R.tEme = box(S, 'hint', 560, 210, 232, 104, `<span><b style="color:${COLOR.rojo};font-size:20px">EMERGENCIA</b><br>Primero resolver el problema</span>`, 'Visible si "HMI".Estado = 4');
    R.tEme.style.borderColor = COLOR.rojo;

    /* Lugar B: TERMINAR QUEMA o una ayuda. */
    R.bFin = box(S, 'bigb', 560, 320, 232, 100, ICON.frio + '<span style="font-size:23px;line-height:1.1">TERMINAR<br>QUEMA</span>', 'Click: SetBit Confirmar_Fin (variable del panel). Visible si "HMI".Estado = 2');
    R.bFin.style.background = COLOR.azul;
    R.bFin.addEventListener('click', () => { ctx.local.confirmFin = true; });
    R.hint = [
      box(S, 'hint', 560, 320, 232, 100, '<span>Para mover compuertas: <b>A MANO</b></span>', 'Visible si "HMI".Estado = 0'),
      box(S, 'hint', 560, 320, 232, 100, '<span>Para empezar otra quema: <b>INICIAR</b></span>', 'Visible si "HMI".Estado = 1'),
      null,
      box(S, 'hint', 560, 320, 232, 100, '<span>Cuando el horno esté frío y descargado: <b>PARAR</b></span>', 'Visible si "HMI".Estado = 3'),
      box(S, 'hint', 560, 320, 232, 100, '<span>Ver qué pasa en <b>PROBLEMAS</b></span>', 'Visible si "HMI".Estado de 4 a 5')
    ];

    /* Cuadro «¿TERMINÓ LA QUEMA?»: tapa los mosaicos, no los botones de mando. */
    R.conf = box(S, 'cbox', 40, 90, 500, 300, '', 'Visible si Confirmar_Fin = 1');
    box(R.conf, 'ctext', 16, 16, 460, 150, '<span><b style="font-size:28px">¿TERMINÓ LA QUEMA?</b><br><br>Se cierran <b>TODAS</b> las compuertas<br>para que el horno se enfríe.</span>');
    const si = box(R.conf, 'bigb', 16, 186, 220, 90, '<span>SÍ, CERRAR</span>', 'Press: SetBitWhileKeyPressed "HMI".FinCarbonizacion. Release: ResetBit Confirmar_Fin');
    si.style.background = COLOR.azul;
    si.dataset.mom = 'hmi.Fin';
    si.dataset.alSoltar = 'cerrarConfirmacion';
    const no = box(R.conf, 'bigb', 256, 186, 220, 90, '<span>NO, VOLVER</span>', 'Click: ResetBit Confirmar_Fin');
    no.style.cssText += `;background:${COLOR.claro};color:#1d1d1d`;
    no.addEventListener('click', () => { ctx.local.confirmFin = false; });
  }

  function paint(ctx) {
    const { plc, io, local } = ctx;
    S.classList.toggle('on', local.pantalla === 'horno');
    if (local.pantalla !== 'horno') return;
    const e = plc.estado;

    for (let i = 0; i < 6; i++) {
      const o = R.tile[i], f = plc.falla[i], ab = IPF.proceso.abierta(i);
      o.temp.innerHTML = Math.round(plc.valor[i]) + '<small> °C</small>';
      vis(o.temp, !f); vis(o.sinl, f);
      o.fill.style.width = (f ? 0 : Math.max(0, Math.min(1, plc.valor[i] / BARMAX)) * 152) + 'px';
      o.pill.textContent = ab ? 'ABIERTA' : 'CERRADA';
      o.pill.style.background = ab ? COLOR.verde : COLOR.gris;
      vis(o.wA, plc.noAbre[i]); vis(o.wC, plc.noCierra[i]);
    }

    const f7 = plc.falla[6];
    R.forn.temp.innerHTML = Math.round(plc.valor[6]) + '<small> °C</small>';
    vis(R.forn.temp, !f7); vis(R.forn.sinl, f7); vis(R.forn.warn, plc.fornBaja);
    R.forn.fill.style.width = (f7 ? 0 : Math.max(0, Math.min(1, plc.valor[6] / BARMAX_F)) * 204) + 'px';

    vis(R.bIni, e <= 1); vis(R.bPar, e === 2 || e === 3); vis(R.bRea, e === 5); vis(R.tEme, e === 4);
    vis(R.bFin, e === 2);
    R.hint.forEach((h, k) => { if (h) vis(h, k === 4 ? e >= 4 : e === k); });
    vis(R.conf, local.confirmFin);
  }

  return { build, paint };
})();
