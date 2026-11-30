"use strict";
/* Planta simulada: tablero, compuertas, temperaturas, fornalha y analizador de gases.
   Es un modelo simple, solo para la demo: no representa la dinámica real del horno. */
window.IPF = window.IPF || {};

IPF.proceso = (function () {
  const AMBIENTE = 25;        // °C
  const TOPE = 650;           // °C al que tiende un sector con la compuerta abierta
  const K_ABRE = [0.20, 0.16, 0.24, 0.18, 0.22, 0.19];   // 1/min, distinto por sector
  const K_CIERRA = 0.04;      // 1/min, enfriamiento con la compuerta cerrada
  const K_FORN = 0.012;       // 1/min, enfriamiento de la fornalha
  const CARRERA = 2000;       // ms que tarda una compuerta en abrir o cerrar

  let io;

  function reset() {
    io = {
      golpe: false,           // golpe de puño apretado (I1.0 en 0)
      aire: true,             // presostato con presión (I1.1 en 1)
      pMarcha: false,         // pulsador de marcha (I0.0)
      pParada: false,         // pulsador de parada apretado (I0.1 en 0)
      T: [470, 505, 520, 490, 535, 480, 860],   // °C; índice 6 = fornalha
      roto: Array(7).fill(false),               // cable de termocupla cortado
      traba: Array(6).fill(false),              // compuerta trabada
      pos: Array(6).fill(0),                    // 0 cerrada … 1 abierta
      termico: true,                            // las temperaturas cambian solas
      analizador: 0,                            // 0 no instalado · 1 conectado · 2 sin comunicación
      CO: 140, CH4: 50                          // lo que mediría el analizador, ppm
    };
    return io;
  }

  /* Sensor magnético ZSO: 1 = compuerta abierta. */
  const abierta = i => io.pos[i] >= 0.95;

  function paso(dt, valvula) {
    const min = dt / 60000;
    let abiertas = 0;
    for (let i = 0; i < 6; i++) {
      if (!io.traba[i]) {
        io.pos[i] += (valvula[i] ? 1 : -1) * dt / CARRERA;
        io.pos[i] = Math.max(0, Math.min(1, io.pos[i]));
      }
      abiertas += io.pos[i];
      if (io.termico) {
        const a = io.pos[i];
        const dT = a * (TOPE - io.T[i]) * K_ABRE[i] - (1 - a) * (io.T[i] - AMBIENTE) * K_CIERRA;
        io.T[i] += dT * min;
      }
    }
    if (io.termico) io.T[6] -= (io.T[6] - AMBIENTE) * K_FORN * min;

    // Gases ilustrativos: más compuertas abiertas, más CO; fornalha fría, humo sin quemar.
    const fria = io.T[6] < 800 ? 1 : 0;
    const coObj = 120 + 45 * abiertas + 160 * fria;
    const ch4Obj = 40 + 12 * abiertas + 190 * fria;
    const f = Math.min(1, dt / 30000);
    io.CO += (coObj - io.CO) * f;
    io.CH4 += (ch4Obj - io.CH4) * f;
  }

  function cargarLena() { io.T[6] = Math.min(1100, io.T[6] + 120); }

  return { reset, paso, abierta, cargarLena, get io() { return io; } };
})();
