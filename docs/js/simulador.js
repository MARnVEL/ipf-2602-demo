"use strict";
/* Panel del simulador: reemplaza al tablero, al horno y al analizador. */
window.IPF = window.IPF || {};

IPF.simulador = (function () {
  const R = { sl: [], num: [], roto: [], traba: [], gate: [], vlv: [] };
  const VEL = [[0, 'Pausa'], [1, '×1'], [10, '×10'], [60, '×60']];
  const io = () => IPF.proceso.io;

  function build(root, ctx, alReiniciar) {
    root.innerHTML = `
      <h3>Simulador</h3>
      <p class="note">Reemplaza al tablero, al horno y al analizador. Lo que cambies acá le llega al PLC simulado como si fueran las entradas reales.</p>
      <div class="grp"><b>Tiempo</b>
        <div class="row">
          <div class="seg" id="sVel" role="group" aria-label="Velocidad">${VEL.map(([v, t]) => `<button type="button" data-vel="${v}">${t}</button>`).join('')}</div>
          <span class="clock" id="sReloj" aria-label="Hora simulada">08:00:00</span>
          <button type="button" class="btnr" id="sReset">Reiniciar</button>
        </div>
      </div>
      <div class="grp"><b>Tablero</b>
        <div class="row">
          <button type="button" class="phys" data-mom="io.pMarcha" title="Pulsador_Marcha, I0.0">MARCHA</button>
          <button type="button" class="phys red" data-mom="io.pParada" title="Pulsador_Parada_NC, I0.1">PARADA</button>
        </div>
        <label><input type="checkbox" id="sGolpe"> Golpe de puño apretado (I1.0)</label>
        <label><input type="checkbox" id="sAire" checked> Hay aire comprimido: presostato (I1.1)</label>
        <div class="lamps">Luces:
          <span class="lamp g" id="sH1">MARCHA</span><span class="lamp y" id="sH2">PARADA</span><span class="lamp r" id="sH3">EMERGENCIA</span>
        </div>
      </div>
      <div class="grp"><b>Horno</b>
        <label><input type="checkbox" id="sTermico" checked> Las temperaturas cambian solas (suben con la compuerta abierta, bajan con la compuerta cerrada)</label>
        <div class="tw"><table class="simtab" id="sTab">
          <tr><th>Sector</th><th>Temperatura</th><th></th><th>Cable<br>cortado</th><th>Compuerta<br>trabada</th><th>Compuerta<br>y válvula</th></tr>
        </table></div>
        <div class="row" style="margin-top:6px"><button type="button" class="btnr" id="sLena">Cargar leña en la fornalha</button></div>
      </div>
      <div class="grp"><b>Analizador de gases</b>
        <label><input type="radio" name="sGas" value="0" checked> No instalado</label>
        <label><input type="radio" name="sGas" value="1"> Instalado y conectado</label>
        <label><input type="radio" name="sGas" value="2"> Instalado, sin comunicación</label>
        <p class="note" style="margin-top:4px">Los valores de CO y CH4 son ilustrativos.</p>
      </div>
      <details class="grp"><summary>Variables del PLC</summary>
        <table class="vars" id="sVars"></table>
      </details>`;

    const $ = id => root.querySelector('#' + id);
    R.vel = [...root.querySelectorAll('#sVel button')];
    R.vel.forEach(b => b.addEventListener('click', () => { ctx.local.vel = +b.dataset.vel; }));
    R.reloj = $('sReloj');
    $('sReset').addEventListener('click', () => { alReiniciar(); sincronizar(); });

    R.golpe = $('sGolpe'); R.aire = $('sAire'); R.termico = $('sTermico');
    R.golpe.addEventListener('change', () => { io().golpe = R.golpe.checked; });
    R.aire.addEventListener('change', () => { io().aire = R.aire.checked; });
    R.termico.addEventListener('change', () => { io().termico = R.termico.checked; });
    R.h = [$('sH1'), $('sH2'), $('sH3')];
    $('sLena').addEventListener('click', () => IPF.proceso.cargarLena());
    R.gas = [...root.querySelectorAll('input[name=sGas]')];
    R.gas.forEach(r => r.addEventListener('change', () => { if (r.checked) io().analizador = +r.value; }));

    const tab = $('sTab');
    for (let i = 0; i < 7; i++) {
      const max = i < 6 ? 700 : 1200;
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${i < 6 ? `TT-0${i + 1}` : 'TIT-07<br>fornalha'}</td>
        <td><input type="range" min="0" max="${max}" step="1" aria-label="Temperatura ${i < 6 ? 'sector ' + (i + 1) : 'fornalha'}"></td>
        <td><input type="number" class="num" min="0" max="${max}" step="1" aria-label="Valor"></td>
        <td><input type="checkbox" aria-label="Cable cortado"></td>
        <td>${i < 6 ? '<input type="checkbox" aria-label="Compuerta trabada">' : ''}</td>
        <td>${i < 6 ? '<span class="gate"><i></i></span> <span class="vlv"></span>' : ''}</td>`;
      tab.appendChild(tr);
      R.sl[i] = tr.querySelector('input[type=range]');
      R.num[i] = tr.querySelector('.num');
      const cbs = tr.querySelectorAll('input[type=checkbox]');
      R.roto[i] = cbs[0];
      R.sl[i].addEventListener('input', () => { io().T[i] = +R.sl[i].value; });
      const fijar = () => { const v = parseFloat(R.num[i].value); if (!isNaN(v)) io().T[i] = Math.max(0, Math.min(max, v)); };
      R.num[i].addEventListener('change', fijar);
      R.num[i].addEventListener('keydown', ev => { if (ev.key === 'Enter') { fijar(); R.num[i].blur(); } });
      R.roto[i].addEventListener('change', () => { io().roto[i] = R.roto[i].checked; });
      if (i < 6) {
        R.traba[i] = cbs[1];
        R.traba[i].addEventListener('change', () => { io().traba[i] = R.traba[i].checked; });
        R.gate[i] = tr.querySelector('.gate i');
        R.vlv[i] = tr.querySelector('.vlv');
      }
    }
    R.vars = $('sVars');
  }

  /* Después de reiniciar: los controles vuelven a los valores de arranque. */
  function sincronizar() {
    const s = io();
    R.golpe.checked = s.golpe; R.aire.checked = s.aire; R.termico.checked = s.termico;
    R.roto.forEach((c, i) => { c.checked = s.roto[i]; });
    R.traba.forEach((c, i) => { c.checked = s.traba[i]; });
    R.gas.forEach(r => { r.checked = +r.value === s.analizador; });
  }

  const bits = (w, n) => w.toString(2).padStart(n, '0').replace(/(\d{4})(?=\d)/g, '$1 ');
  const b01 = arr => arr.map(v => v ? 1 : 0).join(' ');

  function paint(ctx, mantenidos) {
    const { plc, local, reloj } = ctx;
    const s = io();
    R.vel.forEach(b => b.classList.toggle('on', +b.dataset.vel === local.vel));
    R.reloj.textContent = IPF.ui.hhmmss(reloj);
    R.h[0].classList.toggle('on', plc.luzMarcha);
    R.h[1].classList.toggle('on', plc.luzParada);
    R.h[2].classList.toggle('on', plc.alarma);
    for (let i = 0; i < 7; i++) {
      if (document.activeElement !== R.sl[i]) R.sl[i].value = Math.round(s.T[i]);
      if (document.activeElement !== R.num[i]) R.num[i].value = Math.round(s.T[i]);
      if (i < 6) {
        R.gate[i].style.width = (s.pos[i] * 100) + '%';
        R.vlv[i].textContent = plc.orden[i] ? 'abre' : '–';
        R.vlv[i].classList.toggle('on', plc.orden[i]);
      }
    }
    document.querySelectorAll('.phys').forEach(b => b.classList.toggle('down', mantenidos.has(b.dataset.mom)));

    if (R.vars.closest('details').open) {
      const filas = [
        ['"HMI".Estado', plc.estado],
        ['"HMI".HayAviso', +plc.hayAviso],
        ['"HMI".AvisosA', bits(plc.avisosA, 16)],
        ['"HMI".AvisosB', bits(plc.avisosB, 16)],
        ['Automatico · Enfriamiento · Emergencia', b01([plc.auto, plc.enfr, plc.emerg])],
        ['ManualHabilitado', +plc.manual],
        ['FornalhaBaja', +plc.fornBaja],
        ['Valvula1…6_Abrir (Q0.2–Q0.7)', b01(plc.orden)],
        ['Compuerta1…6_Abierta (I0.2–I0.7)', b01([0, 1, 2, 3, 4, 5].map(IPF.proceso.abierta))],
        ['"Temperaturas".Falla[1…7]', b01(plc.falla)],
        ['"Gases".Habilitado · ComOK', b01([plc.gHab, plc.comOK])],
        ['"Gases".EstadoGases', plc.estadoGases],
        ['"Gases".CO_ppm · CH4_ppm', plc.CO.toFixed(1) + ' · ' + plc.CH4.toFixed(1)]
      ];
      R.vars.innerHTML = filas.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('');
    }
  }

  return { build, paint, sincronizar };
})();
