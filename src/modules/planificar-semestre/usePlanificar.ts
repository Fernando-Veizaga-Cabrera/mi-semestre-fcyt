// Acciones de Planificar semestre que también se usan desde Oferta, Docentes y el buscador
import { useCallback } from "react";
import { nombreCarrera } from "../../shared/data/datos";
import { useEstado } from "../../shared/context/EstadoContext";
import { useAvisos } from "../../shared/ui/components/Avisos";
import { buscarCruce, buscarGrupo, buscarMateria, esDeLaCarrera } from "../../shared/utils/horario";

export function usePlanificar() {
  const { actualizar, leer, irA } = useEstado();
  const mostrarAviso = useAvisos();

  // Se llama al presionar "Elegir grupo".
  // Si hay cruce muestra el aviso; si no, agrega el grupo y muestra el mensaje con "Deshacer".
  const elegirGrupo = useCallback(
    (idMateria: string, idGrupo: string, desde?: "oferta") => {
      const s = leer();
      const materia = buscarMateria(idMateria);
      // no se mezclan materias de otra carrera en el horario
      if (s.carrera && !esDeLaCarrera(materia, s.carrera)) {
        mostrarAviso("err", `${materia.nombre} es de ${nombreCarrera(materia.carrera)} y tu horario es de ${nombreCarrera(s.carrera)}.`);
        return;
      }
      const cruce = buscarCruce(s.seleccion, idMateria, buscarGrupo(idMateria, idGrupo));

      if (cruce) {
        actualizar((e) => {
          e.aviso = { materia: idMateria, grupo: idGrupo, cr: cruce };
          e.materiaAbierta = idMateria;
          e.carrera = materia.carrera;
          if (!e.nivel) e.nivel = materia.nivel;
          e.listo = true;
        });
        irA("planificar");
        // llevamos la vista hasta el aviso para que el estudiante lo vea
        setTimeout(() => {
          const aviso = document.getElementById("aviso");
          aviso?.scrollIntoView({ behavior: "smooth", block: "center" });
          aviso?.focus();
        }, 80);
        return;
      }

      const anterior = s.seleccion[idMateria];
      actualizar((e) => {
        e.seleccion[idMateria] = idGrupo;
        e.aviso = null;
        e.exportacion.abierta = false; // el horario cambió: vuelve al paso 2 hasta revisarlo otra vez
        e.carrera = materia.carrera;
        if (!e.nivel) e.nivel = materia.nivel;
        e.listo = true;
      });

      const mensaje = anterior
        ? `Cambiaste ${materia.nombre} al grupo ${idGrupo}. Tu horario no tiene cruces.`
        : `Agregaste ${materia.nombre} (grupo ${idGrupo}) a tu horario.`;
      const deshacer = {
        texto: "Deshacer",
        hacer: () => {
          actualizar((e) => {
            if (anterior) e.seleccion[idMateria] = anterior;
            else delete e.seleccion[idMateria];
          });
          mostrarAviso("ok", "Se deshizo el cambio.");
        },
      };
      const verHorario = desde === "oferta" ? { texto: "Ver mi horario", hacer: () => irA("planificar") } : undefined;
      mostrarAviso("ok", mensaje, deshacer, verHorario);
    },
    [actualizar, leer, irA, mostrarAviso],
  );

  // Abre los grupos de una materia desde el buscador.
  // Si todavía no eligió su carrera, no la elegimos por él: le pedimos que la elija primero.
  const abrirMateria = useCallback(
    (idMateria: string) => {
      const m = buscarMateria(idMateria);
      const carrera = leer().carrera;
      if (carrera && !esDeLaCarrera(m, carrera)) {
        mostrarAviso("err", `${m.nombre} (${m.codigo}) es de ${nombreCarrera(m.carrera)}. Elige esa carrera para verla en tu plan.`);
      }
      actualizar((e) => {
        e.nivel = m.nivel;
        e.aviso = null;
        e.filtroMaterias = "";
        if (!carrera || !esDeLaCarrera(m, carrera)) {
          e.listo = false;
          e.pendiente = idMateria;
          e.materiaAbierta = null;
        } else {
          e.listo = true;
          e.materiaAbierta = idMateria;
        }
      });
      irA("planificar");
      setTimeout(() => {
        if (leer().pendiente) document.getElementById("carrera")?.focus();
      }, 80);
    },
    [actualizar, leer, irA, mostrarAviso],
  );

  // Cambio de carrera en el panel de Planificar.
  // Las materias son de una sola carrera, así que el horario anterior se guarda para poder deshacer.
  const cambiarCarrera = useCallback(
    (carrera: string) => {
      const antes = leer();
      const tenia = Object.keys(antes.seleccion).length;
      actualizar((e) => {
        e.carrera = carrera;
        if (tenia && antes.carrera !== carrera) {
          e.seleccion = {};
          e.aviso = null;
          e.exportacion.abierta = false;
        }
        if (e.pendiente) {
          // venía del buscador: si la materia es de esta carrera, la abrimos
          if (esDeLaCarrera(buscarMateria(e.pendiente), carrera)) {
            e.listo = true;
            e.materiaAbierta = e.pendiente;
          }
          e.pendiente = null;
        } else if (e.materiaAbierta && !esDeLaCarrera(buscarMateria(e.materiaAbierta), carrera)) {
          e.materiaAbierta = null;
        }
      });
      if (tenia && antes.carrera && antes.carrera !== carrera)
        mostrarAviso("ok", `Cambiaste a ${nombreCarrera(carrera)}. Quitamos las ${tenia} materias de tu horario anterior.`, {
          texto: "Deshacer",
          hacer: () =>
            actualizar((e) => {
              e.carrera = antes.carrera;
              e.nivel = antes.nivel;
              e.seleccion = antes.seleccion;
              e.materiaAbierta = null;
            }),
        });
    },
    [actualizar, leer, mostrarAviso],
  );

  return { elegirGrupo, abrirMateria, cambiarCarrera };
}
