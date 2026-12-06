// Qué pantalla se muestra según el # de la dirección (por ejemplo index.html#horarios)
import { useEstado } from "../shared/context/EstadoContext";
import { PlanificarSemestre } from "../modules/planificar-semestre/views/PlanificarSemestre";
import { OfertaAcademica } from "../modules/oferta-academica/views/OfertaAcademica";
import { Horarios } from "../modules/horarios/views/Horarios";
import { Docentes } from "../modules/docentes/views/Docentes";
import { ResultadosBusqueda } from "../modules/busqueda-global/views/ResultadosBusqueda";

export function Rutas() {
  const { seccion, estado } = useEstado();
  switch (seccion) {
    case "oferta":
      return <OfertaAcademica key="oferta" />;
    case "horarios":
      return <Horarios key="horarios" />;
    case "docentes":
      return <Docentes key="docentes" />;
    case "buscar":
      // la key hace que el campo de búsqueda tome la palabra nueva
      return <ResultadosBusqueda key={"buscar-" + estado.busqueda.q} />;
    default:
      return <PlanificarSemestre key="planificar" />;
  }
}
