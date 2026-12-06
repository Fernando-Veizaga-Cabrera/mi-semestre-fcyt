// Lanza una búsqueda: guarda la palabra en recientes y muestra la pantalla de resultados
import { useCallback } from "react";
import { useEstado } from "../../shared/context/EstadoContext";
import { esBusquedaInvalida } from "../../shared/utils/texto";

export function useBusqueda() {
  const { actualizar, esperar, irA } = useEstado();

  return useCallback(
    async (q: string) => {
      const valida = !!q && !esBusquedaInvalida(q);
      actualizar((s) => {
        s.busqueda.q = q;
        s.busqueda.cargando = valida;
        if (valida) s.recientes = [q, ...s.recientes.filter((r) => r !== q)].slice(0, 4);
      });
      irA("buscar");
      if (valida) {
        await esperar(450);
        actualizar((s) => void (s.busqueda.cargando = false));
      }
    },
    [actualizar, esperar, irA],
  );
}
