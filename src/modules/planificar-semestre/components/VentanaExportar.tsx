// Ventana para exportar el horario: elegir formato, cargando, error de conexión y listo
import { useEffect, useRef } from "react";
import { DIAS, FRANJAS, GESTION, nombreCarrera } from "../../../shared/data/datos";
import { useEstado } from "../../../shared/context/EstadoContext";
import { Icono } from "../../../shared/ui/components/Icono";
import { franjasDe, seleccionComoLista } from "../../../shared/utils/horario";
import type { MateriaConGrupo } from "../../../shared/types";

function SemanaMiniatura({ items }: { items: MateriaConGrupo[] }) {
  const en: Record<string, MateriaConGrupo> = {};
  const usadas = new Set<number>();
  items.forEach((x) =>
    x.grupo.sesiones.forEach((s) =>
      franjasDe(s).forEach((f) => {
        en[s.d + "-" + f] = x;
        usadas.add(f);
      }),
    ),
  );
  const filas = FRANJAS.map((_, i) => i).filter((i) => i >= Math.min(0, ...usadas) && i <= Math.max(5, ...usadas));
  return (
    <div style={{ display: "grid", gridTemplateColumns: "40px repeat(6,1fr)", gap: 3, fontSize: 10 }}>
      {["", ...DIAS].map((d, i) => (
        <div key={i} style={{ textAlign: "center", fontWeight: 600, color: "var(--ink2)" }}>
          {d}
        </div>
      ))}
      {filas.map((f) => [
        <div key={"h" + f} style={{ color: "var(--ink2)" }}>
          {FRANJAS[f][0]}
        </div>,
        ...DIAS.map((_, i) => {
          const x = en[i + "-" + f];
          return (
            <div
              key={i + "-" + f}
              style={{
                height: 22,
                borderRadius: 3,
                background: x ? "var(--navy)" : "var(--surface)",
                color: "#fff",
                padding: "2px 4px",
                overflow: "hidden",
                whiteSpace: "nowrap",
                textOverflow: "ellipsis",
              }}
            >
              {x ? x.m.nombre : ""}
            </div>
          );
        }),
      ])}
    </div>
  );
}

export function VentanaExportar() {
  const { estado, actualizar, leer, esperar } = useEstado();
  const ex = estado.exportacion;
  const principal = useRef<HTMLButtonElement>(null);
  const items = seleccionComoLista(estado.seleccion);

  const cerrar = () => {
    actualizar((s) => void (s.exportacion.ventana = false));
    setTimeout(() => document.getElementById("btn-exportar")?.focus(), 30);
  };

  // Escape cierra la ventana; el foco va al botón principal
  useEffect(() => {
    principal.current?.focus();
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") actualizar((s) => void (s.exportacion.ventana = false));
    };
    document.addEventListener("keydown", tecla);
    return () => document.removeEventListener("keydown", tecla);
  }, [ex.fase, actualizar]);

  const descargar = async () => {
    actualizar((s) => {
      s.exportacion.fase = "cargando";
      s.exportacion.pct = 0;
    });
    for (let p = 0; p <= 100; p += 10) {
      await esperar(140);
      if (!leer().exportacion.ventana) return; // la cerró a medio camino
      // si el dispositivo se quedó sin internet, se muestra el error con el botón Reintentar
      if (!navigator.onLine && p >= 60) {
        actualizar((s) => void (s.exportacion.fase = "error"));
        return;
      }
      actualizar((s) => void (s.exportacion.pct = p));
    }
    actualizar((s) => void (s.exportacion.fase = "listo"));
  };

  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && cerrar()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="mt">
        <div className="modal-h">
          <h3 id="mt">Exportar horario</h3>
          <button className="close" aria-label="Cerrar" onClick={cerrar}>
            <Icono nombre="x" tam={18} grosor={2.2} />
          </button>
        </div>
        <div className="modal-b">
          {ex.fase === "elegir" && (
            <>
              <div className="card" style={{ padding: 12, boxShadow: "none", background: "var(--surface2)" }}>
                <p className="xs muted" style={{ margin: "0 0 8px" }}>
                  <b style={{ color: "var(--ink)" }}>Mi horario · Gestión {GESTION}</b> · {nombreCarrera(estado.carrera)}
                </p>
                <SemanaMiniatura items={items} />
              </div>
              <fieldset style={{ border: 0, padding: 0, margin: 0 }} className="stack">
                <legend style={{ fontWeight: 600, fontSize: 14, marginBottom: 8 }}>¿En qué formato lo quieres?</legend>
                {(
                  [
                    ["png", "Imagen (PNG)", "Para guardarla en el celular o compartirla por WhatsApp"],
                    ["pdf", "Documento (PDF)", "Para imprimirlo en tamaño carta"],
                  ] as const
                ).map(([valor, titulo, detalle]) => (
                  <label key={valor} className="radio">
                    <input
                      type="radio"
                      name="fmt"
                      value={valor}
                      checked={ex.fmt === valor}
                      onChange={() => actualizar((s) => void (s.exportacion.fmt = valor))}
                    />
                    <span>
                      <b style={{ fontSize: 14 }}>{titulo}</b>
                      <br />
                      <span className="small muted">{detalle}</span>
                    </span>
                  </label>
                ))}
              </fieldset>
            </>
          )}
          {ex.fase === "cargando" && (
            <div className="stack" style={{ padding: "16px 0" }}>
              <div className="loading-row">
                <span className="spin" />
                Preparando tu horario en {ex.fmt.toUpperCase()}…
              </div>
              <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={ex.pct}>
                <i style={{ width: ex.pct + "%" }} />
              </div>
              <p className="small muted" style={{ margin: 0 }}>
                No cierres esta ventana. Tarda unos segundos.
              </p>
            </div>
          )}
          {ex.fase === "error" && (
            <div className="alert a-err" role="alert">
              <Icono nombre="err" />
              <div className="body">
                <b>Sin conexión al servidor</b>
                <p>
                  No pudimos generar tu horario porque se perdió la conexión. Revisa tu internet y presiona{" "}
                  <b>Reintentar</b>. Tu horario armado no se perdió.
                </p>
              </div>
            </div>
          )}
          {ex.fase === "listo" && (
            <div className="empty" style={{ padding: "24px 10px" }}>
              <div className="ill" style={{ background: "var(--ok-bg)", color: "var(--ok)" }}>
                <Icono nombre="ok" tam={34} grosor={2.2} />
              </div>
              <h3>Tu horario está listo</h3>
              <p>
                Se generó el archivo <b>horario_{GESTION}.{ex.fmt}</b>. Revisa la carpeta de descargas de tu dispositivo.
              </p>
            </div>
          )}
        </div>
        <div className="modal-f">
          {ex.fase !== "listo" && (
            <button className="btn btn-secondary" onClick={cerrar}>
              Cancelar
            </button>
          )}
          {ex.fase === "elegir" && (
            <button ref={principal} className="btn btn-primary" onClick={descargar}>
              <Icono nombre="down" tam={16} grosor={2.2} /> Descargar horario
            </button>
          )}
          {ex.fase === "cargando" && (
            <button className="btn btn-primary" disabled>
              Descargando…
            </button>
          )}
          {ex.fase === "error" && (
            <button ref={principal} className="btn btn-primary" onClick={descargar}>
              Reintentar
            </button>
          )}
          {ex.fase === "listo" && (
            <button ref={principal} className="btn btn-primary" onClick={cerrar}>
              Listo
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
