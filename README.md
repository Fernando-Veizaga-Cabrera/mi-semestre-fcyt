# Mi Semestre FCyT

Prototipo web **mobile-first** para consultar la oferta académica, los horarios y los docentes de la Facultad de Ciencias y Tecnología (FCyT), y armar el horario del semestre sin cruces.

Es una propuesta de rediseño del módulo **Académico Pre-Grado** de SAGAA (UMSS). No reemplaza al sistema oficial ni modifica su base de datos: usa datos de ejemplo.

> Proyecto académico de Interacción Humano-Computadora · Grupo **Bug Busters** · Gestión II-2026.

## Alcance

1. **Planificar semestre** — elegir grupos, armar la semana, detectar cruces, probar otro grupo y exportar.
2. **Oferta académica** — elegir nivel y ver materias/grupos con docente, día, hora y aula.
3. **Horarios** — consultar la semana en lista o calendario.
4. **Docentes** — buscar un docente y ver sus materias, horarios y aulas.
5. **Búsqueda global** — encontrar materias y docentes desde cualquier vista.

## Stack

| Tecnología | Versión | Rol |
|---|---|---|
| React | 19.3 | Interfaz |
| TypeScript | 6.0 | Tipado |
| Vite | 8.3 | Build y servidor de desarrollo |
| ESLint | 10.x | Calidad de código |
| Node.js | 22.20 | Entorno de ejecución |
| npm | 10.9 | Gestor de paquetes |
| Git + GitHub | — | Control de versiones y colaboración |

## Estructura

```text
src/
├── modules/     # funcionalidades (planificar, oferta, horarios, docentes, búsqueda)
├── shared/      # tipos, datos mock, utilidades y UI reutilizable
├── layouts/     # plantillas de página
└── router/      # rutas de la aplicación
```

## Ejecutar el proyecto

```bash
npm install
npm run dev      # desarrollo
npm run build    # build de producción
npm run lint     # análisis estático
npm run preview  # previsualizar el build
```

## Documentación

- [Reglas de equipo](CONTRIBUTING.md)
- [Informe de arquitectura](docs/informe-arquitectura.md)

## Equipo

- Luis Fernando Cárdenas Morales
- Fernando Veizaga Cabrera

Docente: Lic. Corina Flores Villarroel
