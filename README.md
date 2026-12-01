# Control de un horno de carbón vegetal · Demo

Demo interactiva del panel de operador de un horno de carbón vegetal Forno-Fornalha de seis sectores, controlado por un PLC Siemens S7-1200.

**Proyecto final del Grupo 2 (IPF-2602)** del Instituto Politécnico Formosa. Programa del PLC, HMI y demo web: [@MARnVEL](https://github.com/MARnVEL).

**[Abrir la demo](https://marnvel.github.io/ipf-2602-demo/)**

[![Pantalla HORNO trabajando en automático, con el simulador a la derecha](capturas/horno.png)](https://marnvel.github.io/ipf-2602-demo/)

## Qué muestra

- **El panel KTP700 en tamaño real** (800 × 480), con sus cinco pantallas: Presentación, HORNO, A MANO, GASES y PROBLEMAS.
- **Un simulador** que reemplaza al tablero, al horno y al analizador de gases: pulsadores, golpe de puño, presostato, temperaturas, cables cortados, compuertas trabadas y velocidad del tiempo.
- **El comportamiento del controlador**: control de cada compuerta con histéresis (abre a 500 °C o menos, cierra a 540 °C o más), estados del horno, emergencia y rearme, alarmas de maniobra, aviso de fornalha fría y los 23 avisos del panel.

## El sistema real

| | |
|---|---|
| PLC | S7-1200 CPU 1214C DC/DC/Rly + SM 1231 AI 8 × TC |
| Panel | KTP700 Basic PN |
| Analizador | SITRANS TDL por Modbus TCP (solo informa) |
| Programa | TIA Portal V20, todo en Ladder |

El programa del PLC no se publica. Esta demo reproduce su comportamiento visto desde el panel, con un modelo térmico simple del horno; los valores de gases son ilustrativos.

## Cómo está hecha

HTML, CSS y JavaScript sin dependencias ni compilación. GitHub Pages publica la carpeta `docs/`.

```
docs/
├── index.html
├── css/demo.css
├── img/                     logos del panel
└── js/
    ├── ui.js                utilidades de dibujo
    ├── proceso.js           planta simulada
    ├── control.js           comportamiento equivalente del controlador
    ├── avisos.js            los 23 avisos
    ├── simulador.js         panel del simulador
    ├── app.js               arranque y ciclo
    └── pantallas/           plantilla, presentacion, horno, amano, gases, problemas
```

Para verla en local, servir `docs/` con cualquier servidor estático, por ejemplo:

```
python -m http.server 8766 --directory docs
```
