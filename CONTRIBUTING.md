# Reglas de equipo — Bug Busters

Estas reglas organizan la colaboración durante el diseño, construcción y evaluación del prototipo **Mi Semestre FCyT**. Se basan en el Diseño Centrado en el Usuario (DCU) y en los principios de Interacción Humano-Computadora (IHC).

## 1. Enfoque de trabajo

- Diseñamos a partir de **evidencia** (encuestas, entrevistas, pruebas), no de suposiciones.
- Las decisiones se explican por su **impacto en el estudiante**, no solo por preferencia técnica.
- Todo se **itera**: prototipo → evaluación → ajuste.
- Se prioriza la **claridad, accesibilidad y bajo esfuerzo cognitivo**.

## 2. Roles y responsabilidades

| Rol | Responsabilidad |
|---|---|
| Investigación | Encuestas, entrevistas y síntesis de hallazgos |
| Diseño UX/UI | Flujos, wireframes, prototipo y design system |
| Desarrollo | Implementación de vistas y componentes |
| Evaluación | Pruebas con usuarios y registro de hallazgos |
| Documentación | Informe, decisiones y evidencias |

Ambos integrantes asumen todos los roles de forma **rotativa**, para evitar dependencias y compartir el criterio de diseño.

## 3. Comunicación y colaboración

- Coordinación por WhatsApp y registro de los acuerdos importantes en el repositorio.
- Respuesta esperada: dentro de 24 horas hábiles.
- Las decisiones se documentan: qué se decidió, por qué y qué alternativas se descartaron.

## 4. Acuerdos de convivencia

- Crítica al trabajo, nunca a la persona.
- Escuchar antes de responder; toda opinión se fundamenta.
- Si hay desacuerdo, se prueba la alternativa y se decide con evidencia o por consenso.
- Ningún integrante avanza solo en una decisión que afecte al usuario sin consultar.

## 5. Proceso centrado en el usuario

1. **Empatizar y definir**: observar, entrevistar y sintetizar necesidades.
2. **Idear**: generar alternativas y priorizar por impacto/viabilidad.
3. **Prototipar**: baja y alta fidelidad, primero móvil.
4. **Evaluar**: probar con estudiantes y registrar dificultades.

Cada fase deja evidencia: notas, matrices, prototipo y resultados de pruebas.

## 6. Criterios de calidad IHC

Antes de dar una vista por terminada, verificar:

- **Usabilidad**: el usuario logra la tarea sin ayuda, en poco tiempo y con satisfacción.
- **Accesibilidad**: contraste, navegación por teclado, foco visible, textos alternativos y áreas táctiles de al menos 44 px.
- **Mobile-first**: diseñar primero para 360–390 px; el 70 % consulta desde el celular.
- **Prevención de errores**: avisar cruces y confirmar acciones destructivas.
- **Retroalimentación**: estados de carga, vacío, éxito y error.
- **Consistencia**: usar los componentes de `shared/ui` y los mismos patrones en todas las vistas.
- **Carga cognitiva**: una tarea principal por pantalla, jerarquía visual clara y lenguaje simple.
- **Contenido claro**: español directo, sin tecnicismos innecesarios.

## 7. Revisión entre pares

- Todo cambio de interfaz se revisa con el otro integrante antes de integrarse.
- La revisión evalúa **la experiencia**, no solo que el código funcione:
  - ¿Resuelve la necesidad del estudiante?
  - ¿Se entiende sin explicación?
  - ¿Funciona en móvil y con teclado?
  - ¿Es consistente con el resto?
- Los comentarios se justifican con una heurística, una guía de accesibilidad o evidencia de las pruebas.

## 8. Validación con usuarios

- Las pruebas se realizan con estudiantes de la FCyT.
- Se pide **consentimiento informado** y se explica el objetivo de la prueba.
- Se registran tareas, tiempo, errores y comentarios.
- Los datos se presentan de forma **anonimizada**.

## 9. Ética y privacidad

- Solo se usan **datos de ejemplo**; no se incluye información real de estudiantes ni docentes.
- No se publican datos personales en el repositorio.
- Se respeta la diversidad de usuarios y se evita cualquier sesgo o barrera innecesaria.

## 10. Definition of Done

Una tarea está terminada cuando:

- [ ] Responde a una necesidad validada.
- [ ] Funciona en móvil y en escritorio.
- [ ] Cumple los criterios de accesibilidad.
- [ ] Fue revisada por el otro integrante.
- [ ] `npm run lint` y `npm run build` pasan.
- [ ] Está documentada (issue, decisión o informe).

## 11. Resolución de conflictos

1. Se discute el desacuerdo con evidencia.
2. Si persiste, se prueba una versión pequeña o se consulta a un usuario.
3. Si aún no hay acuerdo, se prioriza la alternativa que reduzca el esfuerzo del estudiante.
