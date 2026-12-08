# Planificar Semestre · Prototipo de alta fidelidad

Rediseño del módulo **Académico Pre-Grado** del SAGAA (FCyT - UMSS). Permite elegir la carrera y el nivel, ver las materias y sus grupos, armar un horario sin cruces y exportarlo. También tiene Oferta académica, Horarios por carrera, Docentes y un buscador.

Usa los horarios reales de la gestión 2/2026 de once carreras: Ingeniería de Sistemas, Eléctrica, Electromecánica, Química, de Alimentos, Civil, Electrónica, Industrial, Mecánica, Ingeniería en Biotecnología y Licenciatura en Biología.

Materia: Interacción Humano-Computador · Docente: Mgr. Corina Flores Villarroel · Gestión II-2026 · Grupo Bug Buster

El módulo es de consulta abierta, por eso no pide iniciar sesión.

## Qué se necesita

- [Node.js](https://nodejs.org) versión 20.9 o más nueva (trae `npm`).
- Un navegador actualizado (Chrome, Edge o Firefox).

## Cómo ejecutarlo

En una terminal, dentro de esta carpeta:

```
npm install
npm run dev
```

Luego abre en el navegador la dirección que aparece (normalmente `http://localhost:5173`).

Otros comandos:

| Comando | Para qué sirve |
|---|---|
| `npm run build` | Revisa los tipos y genera la versión final en la carpeta `dist` |
| `npm run preview` | Abre la versión de `dist` para revisarla |
| `npm run lint` | Revisa el código con ESLint |

## Estructura de carpetas

```
src/
├── main.tsx                 Punto de entrada
├── App.tsx                  Une el estado, los mensajes, el layout y las rutas
├── index.css                Colores (regla 60-30-10), tipografía, estados y animaciones
├── layouts/
│   └── LayoutPrincipal.tsx  Cabecera, menú, buscador y menú del celular
├── router/
│   └── Rutas.tsx            Qué pantalla se muestra según el # de la dirección
├── modules/
│   ├── planificar-semestre/ Panel de carrera y nivel, materias, grupos, cruces, mi horario y exportar
│   ├── oferta-academica/    Materias y grupos de la gestión por nivel
│   ├── horarios/            Horarios por carrera (lista y semana)
│   ├── docentes/            Lista de docentes y ficha de cada docente
│   └── busqueda-global/     Buscador de la cabecera y pantalla de resultados
└── shared/
    ├── context/             Estado global y navegación
    ├── data/                Horarios 2/2026 (horarios-2-2026.json) y funciones para leerlos (datos.ts)
    ├── types/               Tipos de TypeScript
    ├── ui/components/       Componentes que se repiten (tablas, mensajes, íconos, pestañas…)
    └── utils/               Cruces de horario y búsqueda sin tildes
```

## Secciones

| Dirección | Sección |
|---|---|
| `#planificar` | Planificar semestre (pantalla de inicio) |
| `#oferta` | Oferta académica |
| `#horarios` | Horarios por carrera |
| `#docentes` | Docentes y ficha de cada docente |
| `#buscar` | Resultados de búsqueda con filtros |

## Botones sin marcar

Al entrar al sistema ningún botón aparece marcado: ni el menú, ni los niveles, ni los turnos, ni las pestañas Lista y Semana. Un botón solo se marca cuando el estudiante hace clic en él. Al pasar de una pantalla a otra, los filtros vuelven a quedar sin marcar, y el menú solo marca la sección si se llegó con un clic en ese botón. Lo que el estudiante armó en Planificar semestre (carrera, nivel y grupos) no se borra al cambiar de pantalla.

Mientras no se marque ningún filtro, se muestra todo: en Oferta académica y en Horarios aparecen todos los niveles y todos los turnos.

## Sobre los datos

Los horarios salen de los reportes "Horario de clases" de la gestión académica 2/2026 que publica el CPD de la Facultad de Ciencias y Tecnología. Para cada carrera están todas sus materias por nivel, con sus grupos, docentes, días, horas y aulas.

- Cada grupo tiene sus clases de **teoría** y, si corresponde, su **auxiliatura** (marcada como "Aux.").
- Los grupos de **laboratorio de Física** (A1, B2, C3…) se eligen aparte, por eso aparecen como una materia más: "Física Básica I (laboratorio)" o "Física General (laboratorio)".
- Las horas son las reales: una clase puede durar 1 h 30 min o varias horas (por ejemplo, un laboratorio de 14:15 a 18:45). Los cruces se revisan por minutos.
- Cuando el reporte dice "Por designar", el prototipo muestra "Por designar".
- Los nombres se pasaron de mayúsculas a formato normal y se agregaron las tildes más comunes.
