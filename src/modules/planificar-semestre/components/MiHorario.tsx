// "Mi horario semanal": la semana o la lista con los grupos elegidos
import { useEstado } from "../../../shared/context/EstadoContext";
import { EstadoVacio } from "../../../shared/ui/components/EstadoVacio";
import { Pestanas } from "../../../shared/ui/components/Pestanas";
import { TablaLista } from "../../../shared/ui/components/TablaLista";
import { TablaSemana } from "../../../shared/ui/components/TablaSemana";
import { buscarGrupo, buscarMateria, seleccionComoLista } from "../../../shared/utils/horario";

export function MiHorario() {
  const { estado, actualizar } = useEstado();
  const items = seleccionComoLista(estado.seleccion);
  const fantasma = estado.aviso
    ? { m: buscarMateria(estado.aviso.materia), grupo: buscarGrupo(estado.aviso.materia, estado.aviso.grupo) }
    : null;

  return (
    <div className="card pad stack">
      <div className="row between">
        <h2 style={{ fontSize: 20 }}>Mi horario semanal</h2>
        <Pestanas
          etiqueta="Vista del horario"
          opciones={[
            { valor: "lista", texto: "Lista" },
            { valor: "semana", texto: "Semana" },
          ]}
          elegida={estado.vistaPlan}
          alElegir={(v) => actualizar((s) => void (s.vistaPlan = v))}
        />
      </div>
      {!items.length ? (
        <EstadoVacio icono="cal" titulo="Todavía no elegiste grupos">
          Abre una materia, presiona <b>Elegir grupo</b> y el bloque aparecerá aquí con su día, hora y aula.
        </EstadoVacio>
      ) : estado.vistaPlan === "lista" ? (
        <TablaLista items={items} />
      ) : (
        <TablaSemana items={items} fantasma={fantasma} />
      )}
    </div>
  );
}
