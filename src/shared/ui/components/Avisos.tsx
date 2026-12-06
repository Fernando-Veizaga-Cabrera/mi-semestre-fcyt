// Mensajes cortos abajo de la pantalla (toasts), con botón Deshacer opcional.
// Se muestra un solo mensaje a la vez para no deshacer por error un cambio viejo.
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Icono } from "./Icono";

interface Accion {
  texto: string;
  hacer: () => void;
}
interface Aviso {
  id: number;
  tipo: "ok" | "err";
  mensaje: string;
  accion?: Accion;
  accion2?: Accion;
  saliendo?: boolean;
}
type Mostrar = (tipo: "ok" | "err", mensaje: string, accion?: Accion, accion2?: Accion) => void;

const Contexto = createContext<Mostrar>(() => {});
const DURACION = 6000;

export function AvisosProvider({ children }: { children: ReactNode }) {
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const contador = useRef(0);

  const mostrar = useCallback<Mostrar>((tipo, mensaje, accion, accion2) => {
    contador.current += 1;
    setAviso({ id: contador.current, tipo, mensaje, accion, accion2 });
  }, []);

  const quitar = useCallback((id: number) => {
    setAviso((a) => (a && a.id === id ? { ...a, saliendo: true } : a));
    setTimeout(() => setAviso((a) => (a && a.id === id ? null : a)), 250);
  }, []);

  useEffect(() => {
    if (!aviso || aviso.saliendo) return;
    const t = setTimeout(() => quitar(aviso.id), DURACION);
    return () => clearTimeout(t);
  }, [aviso, quitar]);

  return (
    <Contexto.Provider value={mostrar}>
      {children}
      <div id="toasts" aria-live="polite">
        {aviso && (
          <div key={aviso.id} className={`toast ${aviso.tipo} ${aviso.saliendo ? "out" : ""}`} role="status">
            <span className="ic">{aviso.tipo === "ok" ? <Icono nombre="check" tam={14} grosor={3} color="#fff" /> : "!"}</span>
            <span className="msg">{aviso.mensaje}</span>
            {aviso.accion2 && (
              <button
                onClick={() => {
                  aviso.accion2!.hacer();
                  quitar(aviso.id);
                }}
              >
                {aviso.accion2.texto}
              </button>
            )}
            {aviso.accion && (
              <button
                onClick={() => {
                  aviso.accion!.hacer();
                  quitar(aviso.id);
                }}
              >
                {aviso.accion.texto}
              </button>
            )}
            <span className="bar" style={{ animationDuration: DURACION + "ms" }} />
          </div>
        )}
      </div>
    </Contexto.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAvisos = () => useContext(Contexto);
