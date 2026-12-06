// Estado global y navegación entre secciones (con el # de la dirección)
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { Seccion } from "../types";
import { desmarcarBotones, estadoInicial } from "./estadoInicial";
import type { Estado } from "./estadoInicial";

const SECCIONES: Seccion[] = ["planificar", "oferta", "horarios", "docentes", "buscar"];

const leerSeccion = (): Seccion => {
  const r = window.location.hash.slice(1) as Seccion;
  return SECCIONES.includes(r) ? r : "planificar";
};

interface ValorContexto {
  estado: Estado;
  // recibe una función que modifica una copia del estado
  actualizar: (cambio: (s: Estado) => void) => void;
  // estado más reciente (para leerlo dentro de funciones async)
  leer: () => Estado;
  esperar: (ms: number) => Promise<void>;
  seccion: Seccion;
  irA: (s: Seccion) => void;
  // se llama cuando el estudiante hace clic en un botón del menú
  clicMenu: (s: Seccion) => void;
}

const Contexto = createContext<ValorContexto | null>(null);

export function EstadoProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>(estadoInicial);
  const [seccion, setSeccion] = useState<Seccion>(leerSeccion);
  const ultimo = useRef(estado);
  const menuPresionado = useRef<Seccion | null>(null);

  const actualizar = useCallback((cambio: (s: Estado) => void) => {
    const copia = structuredClone(ultimo.current);
    cambio(copia);
    ultimo.current = copia;
    setEstado(copia);
  }, []);

  const leer = useCallback(() => ultimo.current, []);

  // pequeña espera para mostrar los estados de carga, como si se consultara al servidor
  const esperar = useCallback((ms: number) => new Promise<void>((r) => setTimeout(r, ms)), []);

  const irA = useCallback((s: Seccion) => {
    if (window.location.hash !== "#" + s) window.location.hash = s;
  }, []);

  const clicMenu = useCallback(
    (s: Seccion) => {
      menuPresionado.current = s;
      // si ya está en esa sección no hay cambio de #, así que se marca aquí
      if (leerSeccion() === s) actualizar((e) => void (e.navMarcado = s));
    },
    [actualizar],
  );

  useEffect(() => {
    const alCambiar = () => {
      const nueva = leerSeccion();
      const desdeMenu = menuPresionado.current === nueva;
      menuPresionado.current = null;
      actualizar((e) => {
        e.navMarcado = desdeMenu ? nueva : null;
        desmarcarBotones(e);
      });
      setSeccion(nueva);
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("hashchange", alCambiar);
    return () => window.removeEventListener("hashchange", alCambiar);
  }, [actualizar]);

  const valor = useMemo(
    () => ({ estado, actualizar, leer, esperar, seccion, irA, clicMenu }),
    [estado, actualizar, leer, esperar, seccion, irA, clicMenu],
  );
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useEstado() {
  const v = useContext(Contexto);
  if (!v) throw new Error("useEstado debe usarse dentro de EstadoProvider");
  return v;
}
