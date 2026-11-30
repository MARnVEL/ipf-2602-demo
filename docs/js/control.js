"use strict";
/* Comportamiento equivalente del controlador (GEN-05 Rev. 4).
   Reproduce lo que hace el programa visto desde afuera: estados, compuertas, alarmas y avisos.
   No es el programa del PLC. */
window.IPF = window.IPF || {};

IPF.control = (function () {
  /* Consignas (en el PLC viven en un bloque de datos remanente y se ajustan sin tocar la lógica). */
  const C = { SpAbrir: 500, SpCerrar: 540, SpFornalha: 800, TMin: -50, TMax: 1250, TManiobra: 15000 };

  let plc, hmi;

  function reset() {
    /* Variables que escribe el panel: todos son pulsos. */
    hmi = {
      Marcha: false, Parada: false, Rearme: false, Fin: false,
      ManAbre: Array(6).fill(false), ManCierra: Array(6).fill(false)
    };
    plc = {
      auto: false, emerg: false, enfr: false, manual: false,
      golpeOk: true, aireOk: true,
      orden: Array(6).fill(false),
      tA: Array(6).fill(0), tC: Array(6).fill(0),
      noAbre: Array(6).fill(false), noCierra: Array(6).fill(false),
      valor: Array(7).fill(0),
      falla: Array(7).fill(true),          // las lecturas arrancan en falla hasta la primera medición
      fornBaja: false, estado: 0, hayAviso: false,
      avisosA: 0, avisosB: 0,
      luzMarcha: false, luzParada: true, alarma: false,
      // analizador de gases
      gHab: false, gReloj: 0, gTof: 0, comOK: false, CO: 0, CH4: 0, estadoGases: 0, sinCom: false
    };
    return { plc, hmi };
  }

  /* Cada 1 s: lectura de las siete termocuplas. */
  function lecturaTemperaturas(io) {
    for (let i = 0; i < 7; i++) {
      const raw = io.roto[i] ? 32767 : Math.max(-32768, Math.min(32767, Math.round(io.T[i] * 10)));
      plc.valor[i] = raw / 10;
      plc.falla[i] = raw === 32767 || raw === -32768 || plc.valor[i] < C.TMin || plc.valor[i] > C.TMax;
    }
  }

  /* Ciclo del programa principal. dt en ms. */
  function ciclo(io, dt) {
    const golpeOk = !io.golpe, aireOk = io.aire;
    const paradaNC = !io.pParada;

    // Emergencia: entra con golpe de puño o falta de aire; sale con las dos cosas bien y REARMAR.
    if (!golpeOk || !aireOk) plc.emerg = true;
    if (golpeOk && aireOk && hmi.Rearme) plc.emerg = false;

    // Marcha, fin de quema y parada (el orden importa: gana la parada).
    const marcha = hmi.Marcha || io.pMarcha;
    if (marcha && !plc.emerg && !plc.auto) plc.enfr = false;
    if (marcha && !plc.emerg) plc.auto = true;
    if (hmi.Fin && plc.auto) plc.enfr = true;
    if (hmi.Parada || !paradaNC || plc.emerg) plc.auto = false;

    const manual = !plc.auto && !plc.emerg && !plc.enfr;
    const forzar = plc.emerg || plc.enfr || hmi.Parada || !paradaNC;

    // Seis compuertas: control todo o nada con histéresis. El cierre siempre gana.
    for (let i = 0; i < 6; i++) {
      const T = plc.valor[i];
      let o = plc.orden[i];
      if ((plc.auto && T <= C.SpAbrir) || (manual && hmi.ManAbre[i])) o = true;
      if (forzar || plc.falla[i] || T >= C.SpCerrar || (manual && hmi.ManCierra[i]) || (!plc.auto && !manual)) o = false;
      plc.orden[i] = o;

      const ab = IPF.proceso.abierta(i);
      plc.tA[i] = (o && !ab) ? Math.min(plc.tA[i] + dt, C.TManiobra) : 0;
      plc.tC[i] = (!o && ab) ? Math.min(plc.tC[i] + dt, C.TManiobra) : 0;
      plc.noAbre[i] = plc.tA[i] >= C.TManiobra;
      plc.noCierra[i] = plc.tC[i] >= C.TManiobra;
    }

    plc.fornBaja = plc.auto && !plc.enfr && !plc.falla[6] && plc.valor[6] < C.SpFornalha;

    plc.luzMarcha = plc.auto;
    plc.luzParada = !plc.auto;
    plc.alarma = plc.emerg;

    // Estado para el panel: gana el último que se cumple.
    let e = 0;
    if (plc.enfr) e = 1;
    if (plc.auto) e = 2;
    if (plc.auto && plc.enfr) e = 3;
    if (plc.emerg) e = 4;
    if (plc.emerg && golpeOk && aireOk) e = 5;
    plc.estado = e;

    plc.golpeOk = golpeOk; plc.aireOk = aireOk; plc.manual = manual;

    lecturaGases(io, dt);

    plc.hayAviso = plc.emerg || plc.fornBaja || plc.falla.some(Boolean) ||
      plc.noAbre.some(Boolean) || plc.noCierra.some(Boolean) || plc.sinCom;

    // Avisos del panel: un bit por aviso en dos palabras de 16 bits.
    let a = 0, b = 0;
    if (!golpeOk) a |= 1 << 0;
    if (!aireOk) a |= 1 << 1;
    if (plc.fornBaja) a |= 1 << 2;
    if (plc.falla[6]) a |= 1 << 3;
    for (let i = 0; i < 6; i++) {
      if (plc.falla[i]) a |= 1 << (4 + i);
      if (plc.noAbre[i]) a |= 1 << (10 + i);
      if (plc.noCierra[i]) b |= 1 << i;
    }
    if (plc.sinCom) b |= 1 << 6;
    plc.avisosA = a; plc.avisosB = b;
  }

  /* Analizador de gases por Modbus TCP: pregunta cada 1 s; sin respuesta en 5 s, no hay comunicación. */
  function lecturaGases(io, dt) {
    plc.gHab = io.analizador !== 0;
    plc.gReloj += dt;
    let respuesta = false;
    if (plc.gReloj >= 1000) {
      plc.gReloj -= 1000;
      respuesta = plc.gHab && io.analizador === 1;
    }
    if (respuesta) { plc.gTof = 5000; plc.CO = io.CO; plc.CH4 = io.CH4; }
    else plc.gTof = Math.max(0, plc.gTof - dt);
    plc.comOK = plc.gTof > 0;

    let g = 0;
    if (plc.gHab && !plc.comOK) g = 1;
    if (plc.gHab && plc.comOK) g = 2;
    plc.estadoGases = g;
    plc.sinCom = plc.gHab && !plc.comOK;
  }

  return { C, reset, lecturaTemperaturas, ciclo, get plc() { return plc; }, get hmi() { return hmi; } };
})();
