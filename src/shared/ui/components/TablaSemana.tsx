// Horario en forma de semana (columnas = días, filas = franjas de 1 h 30 min).
// Una clase larga (por ejemplo un laboratorio de 4 horas) ocupa varias filas.
// En el celular se ve un día a la vez con los botones LU, MA, MI...
import { Fragment } from "react";
import { DIAS, FRANJAS } from "../../data/datos";
import { useEstado } from "../../context/EstadoContext";
import { encajaEnFranja, franjasDe } from "../../utils/horario";
import type { MateriaConGrupo, Sesion } from "../../types";

interface Props {
  items: MateriaConGrupo[];
  fantasma?: MateriaConGrupo | null; // grupo que choca, se dibuja con borde punteado
}

interface Bloque {
  clave: string;
  titulo: string;
  detalle: string;
  color: number;
  fantasma?: boolean;
}

const detalleDe = (x: MateriaConGrupo, s: Sesion) =>
  `${x.grupo.id}${s.t === "A" ? " · Aux." : ""} · ${s.a}${encajaEnFranja(s) ? "" : ` · ${s.i}–${s.f}`}`;

export function TablaSemana({ items, fantasma }: Props) {
  const { estado, actualizar } = useEstado();
  // en el celular se muestra el día elegido; si no eligió ninguno, el lunes (sin marcar el botón)
  const diaVisible = estado.dia ?? 0;

  // cada materia tiene su color y se reparte en las celdas que ocupa
  const enCelda: Record<string, Bloque[]> = {};
  const colores: Record<string, number> = {};
  let siguiente = 0;
  const usadas = new Set<number>();
  const poner = (x: MateriaConGrupo, esFantasma: boolean) => {
    if (!esFantasma && !(x.m.id in colores)) colores[x.m.id] = siguiente++ % 4;
    x.grupo.sesiones.forEach((s) =>
      franjasDe(s).forEach((f) => {
        usadas.add(f);
        const lista = (enCelda[s.d + "-" + f] ||= []);
        const clave = x.m.id + x.grupo.id + (esFantasma ? "f" : "");
        // una sola tarjeta por materia en cada celda (teoría y auxiliatura del mismo grupo no se repiten)
        if (lista.some((b) => b.clave === clave)) return;
        lista.push({
          clave,
          titulo: x.m.nombre,
          detalle: esFantasma ? "Cruce de horario" : detalleDe(x, s),
          color: colores[x.m.id] ?? 0,
          fantasma: esFantasma,
        });
      }),
    );
  };
  items.forEach((x) => poner(x, false));
  if (fantasma) poner(fantasma, true);

  // se muestran las filas desde la primera clase hasta la última (mínimo de 06:45 a 15:45)
  const primera = Math.min(0, ...usadas);
  const ultima = Math.max(5, ...usadas);
  const filas = FRANJAS.map((_, i) => i).filter((i) => i >= primera && i <= ultima);

  return (
    <>
      <div className="day-pick chips" role="group" aria-label="Día">
        {DIAS.map((d, i) => (
          <button key={d} className="chip" aria-pressed={estado.dia === i} onClick={() => actualizar((s) => void (s.dia = i))}>
            {d}
          </button>
        ))}
      </div>
      <div className="week" role="table" aria-label="Horario semanal">
        <div />
        {DIAS.map((d, i) => (
          <div key={d} className={`dh ${diaVisible === i ? "on" : ""}`}>
            {d}
          </div>
        ))}
        {filas.map((f) => (
          <Fragment key={f}>
            <div className="hh">{FRANJAS[f][0]}</div>
            {DIAS.map((_, i) => {
              const k = i + "-" + f;
              return (
                <div key={k} className={`cell ${diaVisible === i ? "on" : ""}`}>
                  {enCelda[k]?.map((b) => (
                    <div key={b.clave} className={b.fantasma ? "blk ghost" : `blk alt${b.color}`}>
                      <b>{b.titulo}</b>
                      <span>{b.detalle}</span>
                    </div>
                  ))}
                </div>
              );
            })}
          </Fragment>
        ))}
      </div>
    </>
  );
}
