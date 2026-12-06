// Pantalla principal: Planificar semestre
import { useEstado } from "../../../shared/context/EstadoContext";
import { EstadoVacio } from "../../../shared/ui/components/EstadoVacio";
import { Migas } from "../../../shared/ui/components/Migas";
import { buscarMateria } from "../../../shared/utils/horario";
import { nombreCarrera } from "../../../shared/data/datos";
import { GruposMateria } from "../components/GruposMateria";
import { CargandoMaterias, ListaMaterias } from "../components/ListaMaterias";
import { MiHorario } from "../components/MiHorario";
import { PanelPlanificar } from "../components/PanelPlanificar";
import { VentanaExportar } from "../components/VentanaExportar";

function PlanVacio() {
  const { estado } = useEstado();
  if (estado.pendiente) {
    const m = buscarMateria(estado.pendiente);
    return (
      <EstadoVacio enTarjeta alto icono="info" titulo="Primero elige tu carrera">
        Para ver los grupos de <b>{m.nombre}</b> elige <b>{nombreCarrera(m.carrera)}</b> en el panel de Planificar
        semestre. Ya marcamos el nivel {m.nivel} por ti.
      </EstadoVacio>
    );
  }
  return (
    <EstadoVacio enTarjeta alto icono="cal" titulo="Arma tu horario sin cruces">
      Elige tu carrera y tu nivel en el panel de Planificar semestre. Te mostraremos tus materias, sus grupos y cómo
      queda tu semana.
    </EstadoVacio>
  );
}

export function PlanificarSemestre() {
  const { estado, actualizar } = useEstado();
  const abierta = estado.materiaAbierta;

  return (
    <>
      <Migas
        partes={
          abierta
            ? [
                {
                  texto: "Planificar semestre",
                  href: "#planificar",
                  alHacerClic: () =>
                    actualizar((s) => {
                      s.materiaAbierta = null;
                      s.aviso = null;
                    }),
                },
                { texto: buscarMateria(abierta).nombre },
              ]
            : [{ texto: "Planificar semestre" }]
        }
      />
      <div className="grid-plan">
        <PanelPlanificar />
        <section className="stack" style={{ minWidth: 0 }}>
          {!estado.listo ? (
            <PlanVacio />
          ) : estado.cargando ? (
            <CargandoMaterias nivel={estado.nivel} />
          ) : abierta ? (
            <GruposMateria id={abierta} />
          ) : (
            <ListaMaterias />
          )}
          {estado.listo && !estado.cargando && <MiHorario />}
        </section>
      </div>
      {estado.exportacion.ventana && <VentanaExportar />}
    </>
  );
}
