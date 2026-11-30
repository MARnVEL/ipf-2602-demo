"use strict";
/* Arranque: arma las pantallas, conecta los botones y hace correr el ciclo del PLC. */
(function () {
  const DT = 50;   // ms simulados por ciclo del programa
  const H = document.getElementById('hmi');
  const P = IPF.pantallas;
  const ORDEN = [P.presentacion, P.horno, P.amano, P.gases, P.problemas, P.plantilla];   // la plantilla va encima

  const local = { pantalla: 'pres', confirmFin: false, vel: 1 };
  let reloj = 0, acc1s = 0;

  const ctx = {
    get plc() { return IPF.control.plc; },
    get hmi() { return IPF.control.hmi; },
    get io() { return IPF.proceso.io; },
    get reloj() { return reloj; },
    local
  };

  function reiniciar() {
    IPF.proceso.reset(); IPF.control.reset(); IPF.avisos.reset();
    reloj = 0; acc1s = 0;
    local.pantalla = 'pres'; local.confirmFin = false;
    pendientes.clear(); mantenidos.clear(); alSoltar = [];
  }

  /* ---- Botones momentáneos: el bit vale 1 al menos un ciclo y mientras se mantenga apretado ---- */
  const pendientes = new Set(), mantenidos = new Set();
  let alSoltar = [];

  function setBit(path, v) {
    const p = path.split('.');
    const raiz = p[0] === 'io' ? IPF.proceso.io : IPF.control.hmi;
    if (p.length === 3) raiz[p[1]][+p[2]] = v; else raiz[p[1]] = v;
  }
  function apretar(path) { setBit(path, true); pendientes.add(path); mantenidos.add(path); }
  function despuesDelCiclo() {
    for (const k of [...pendientes]) if (!mantenidos.has(k)) { setBit(k, false); pendientes.delete(k); }
  }
  function soltarTodo() { mantenidos.clear(); alSoltar.forEach(f => f()); alSoltar = []; }
  document.addEventListener('pointerup', soltarTodo);
  document.addEventListener('pointercancel', soltarTodo);
  window.addEventListener('blur', soltarTodo);

  function conectarMomentaneos(raiz) {
    raiz.querySelectorAll('[data-mom]').forEach(b => {
      b.addEventListener('pointerdown', ev => {
        if (b.offsetParent === null) return;
        ev.preventDefault();
        apretar(b.dataset.mom);
        b.classList.add('down');
        alSoltar.push(() => b.classList.remove('down'));
        if (b.dataset.alSoltar === 'cerrarConfirmacion') alSoltar.push(() => { local.confirmFin = false; });
      });
    });
  }

  /* ---- Escala del panel para que entre en pantallas chicas ---- */
  function ajustar() {
    const caja = document.getElementById('scalebox'), bz = document.getElementById('bezel');
    const s = Math.min(1, caja.clientWidth / 848);
    bz.style.transform = `scale(${s})`;
    caja.style.height = (528 * s) + 'px';
  }
  window.addEventListener('resize', ajustar);

  /* ---- Arranque ---- */
  reiniciar();
  ORDEN.forEach(p => p.build(H, ctx));
  const sim = document.getElementById('sim');
  IPF.simulador.build(sim, ctx, reiniciar);
  conectarMomentaneos(H);
  conectarMomentaneos(sim);
  document.getElementById('cbTags').addEventListener('change', ev => {
    document.body.classList.toggle('showtags', ev.target.checked);
  });
  ajustar();

  /* El navegador puede espaciar los temporizadores: se mide el tiempo real transcurrido
     y se corren los ciclos que correspondan a la velocidad elegida (máximo 1 s real por vez). */
  let antes = performance.now(), resto = 0;
  setInterval(() => {
    const ahora = performance.now();
    const real = Math.min(1000, ahora - antes);
    antes = ahora;
    resto += real * local.vel;
    const ciclos = Math.floor(resto / DT);
    resto -= ciclos * DT;
    for (let k = 0; k < ciclos; k++) {
      reloj += DT; acc1s += DT;
      if (acc1s >= 1000) { acc1s -= 1000; IPF.control.lecturaTemperaturas(IPF.proceso.io); }   // OB30, cada 1 s
      IPF.control.ciclo(IPF.proceso.io, DT);                                                   // OB1
      despuesDelCiclo();
      IPF.proceso.paso(DT, IPF.control.plc.orden);
    }
  }, DT);

  function pintar() {
    ORDEN.forEach(p => p.paint(ctx));
    IPF.simulador.paint(ctx, mantenidos);
  }
  setInterval(pintar, 100);
  pintar();
})();
