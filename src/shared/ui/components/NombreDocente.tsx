// Nombre del docente como enlace. Al pasar el cursor (o con el teclado) muestra su información.
// La información flotante usa posición fija para que no quede cortada dentro de las tablas.
import { useState } from "react";
import { nombreDocente } from "../../data/datos";
import { useEstado } from "../../context/EstadoContext";
import { resumenHorario } from "../../utils/horario";
import type { Grupo, Materia } from "../../types";

interface Props {
  clave: string;
  materia?: Materia;
  grupo?: Grupo;
}

export function NombreDocente({ clave, materia, grupo }: Props) {
  const { actualizar, irA } = useEstado();
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  // docente por designar: solo texto, no tiene ficha
  if (!clave) return <span className="muted">Por designar</span>;

  const mostrar = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    let x = r.left;
    let y = r.bottom + 8;
    if (x + 300 > window.innerWidth) x = window.innerWidth - 306;
    if (y + 150 > window.innerHeight) y = r.top - 158;
    setPos({ x: Math.max(8, x), y });
  };

  const abrirFicha = () => {
    actualizar((s) => {
      s.docentes.seleccion = clave;
      s.docentes.q = "";
    });
    irA("docentes");
  };

  return (
    <span className="tipwrap" onMouseEnter={(e) => mostrar(e.currentTarget)} onMouseLeave={() => setPos(null)}>
      <button className="lnk" onClick={abrirFicha} onFocus={(e) => mostrar(e.currentTarget)} onBlur={() => setPos(null)}>
        {nombreDocente(clave)}
      </button>
      {pos && (
        <span id="ftip" role="tooltip" style={{ left: pos.x, top: pos.y }}>
          <b>{nombreDocente(clave)}</b>
          {materia && grupo && (
            <p>
              {materia.nombre} · Grupo {grupo.id} · {resumenHorario(grupo)}
            </p>
          )}
          <span className="lnk" style={{ fontSize: 13 }}>
            Ver ficha del docente ›
          </span>
        </span>
      )}
    </span>
  );
}
