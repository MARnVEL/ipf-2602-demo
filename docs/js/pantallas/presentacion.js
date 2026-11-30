"use strict";
/* Pantalla de presentación: la primera al encender el panel. */
window.IPF = window.IPF || {};
IPF.pantallas = IPF.pantallas || {};

IPF.pantallas.presentacion = (function () {
  const { box, img, COLOR } = IPF.ui;
  let S;

  function build(H, ctx) {
    S = box(H, 'scr', 0, 0, 800, 480);
    S.style.background = COLOR.oscuro;
    img(S, 'img/IPF_horizontal_blanco_230x89.png', 20, 10, 230, 89, 'Instituto Politécnico Formosa');
    img(S, 'img/Formosa_bandera_154x84.png', 626, 12, 154, 84, 'Bandera de la Provincia de Formosa');
    box(S, 'pres-t', 0, 110, 800, 60, 'CONTROL DEL HORNO DE CARBÓN');
    box(S, 'pres-s', 0, 175, 800, 40, 'Sistema Forno-Fornalha · Parque Industrial Carbonífero');
    box(S, 'pres-i', 0, 225, 800, 90, 'Instituto Politécnico Formosa «Dr. Alberto Marcelo Zorrilla»<br>Proyecto IPF-2602 · Grupo 2');
    const ent = box(S, 'bigb', 250, 330, 300, 90, '<span>ENTRAR</span>', 'Click: ActivateScreen "Horno"');
    ent.style.background = COLOR.verde;
    ent.setAttribute('role', 'button');
    ent.addEventListener('click', () => { ctx.local.pantalla = 'horno'; });
  }

  function paint(ctx) { S.classList.toggle('on', ctx.local.pantalla === 'pres'); }

  return { build, paint };
})();
