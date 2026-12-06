// Estructura que se repite en todas las pantallas: cabecera, menú, contenido y menú del celular.
// Los botones del menú solo aparecen marcados cuando el estudiante hace clic en ellos.
import type { ReactNode } from "react";
import { useEstado } from "../shared/context/EstadoContext";
import { Icono } from "../shared/ui/components/Icono";
import { GESTION } from "../shared/data/datos";
import type { Seccion } from "../shared/types";
import { BuscadorGlobal } from "../modules/busqueda-global/components/BuscadorGlobal";

const MENU: { seccion: Seccion; texto: string; corto: string; icono: string }[] = [
  { seccion: "planificar", texto: "Planificar semestre", corto: "Planificar", icono: "cal" },
  { seccion: "oferta", texto: "Oferta académica", corto: "Oferta", icono: "lista" },
  { seccion: "horarios", texto: "Horarios", corto: "Horarios", icono: "reloj" },
  { seccion: "docentes", texto: "Docentes", corto: "Docentes", icono: "user" },
];
const MENU_CELULAR = [...MENU, { seccion: "buscar" as Seccion, texto: "Buscar", corto: "Buscar", icono: "search" }];

export function LayoutPrincipal({ children }: { children: ReactNode }) {
  const { estado, clicMenu, seccion } = useEstado();
  const marcado = (s: Seccion) => (estado.navMarcado === s ? "page" : undefined);

  return (
    <div id="app">
      <header className="top">
        <div className="top-in">
          <a className="brand" href="#planificar" aria-label="Planificar Semestre, inicio">
            <span className="brand-mark">FCyT</span>
            <span className="brand-txt">
              <b>SAGAA · Académico Pre-Grado</b>
              <span>Planificar Semestre · Gestión {GESTION}</span>
            </span>
          </a>
          <nav className="nav" aria-label="Menú principal">
            {MENU.map((m) => (
              <a key={m.seccion} href={"#" + m.seccion} data-nav={m.seccion} aria-current={marcado(m.seccion)} onClick={() => clicMenu(m.seccion)}>
                {m.texto}
              </a>
            ))}
          </nav>
          <BuscadorGlobal />
          <a className="btn btn-ghost msearch" href="#buscar" style={{ color: "#fff" }} aria-label="Buscar">
            <Icono nombre="search" tam={20} grosor={2.2} />
          </a>
        </div>
      </header>

      <main id="view">
        <div className="view" key={seccion}>
          {children}
        </div>
      </main>

      <nav className="tabbar" aria-label="Menú principal (celular)">
        {MENU_CELULAR.map((m) => (
          <a key={m.seccion} href={"#" + m.seccion} data-nav={m.seccion} aria-current={marcado(m.seccion)} onClick={() => clicMenu(m.seccion)}>
            <Icono nombre={m.icono} tam={22} />
            {m.corto}
          </a>
        ))}
      </nav>

    </div>
  );
}
