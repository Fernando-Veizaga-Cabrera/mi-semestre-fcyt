// Pestañas Lista / Semana. Ninguna aparece marcada hasta que el estudiante hace clic.
interface Props<T extends string> {
  opciones: { valor: T; texto: string }[];
  elegida: T | "";
  alElegir: (v: T) => void;
  etiqueta: string;
}

export function Pestanas<T extends string>({ opciones, elegida, alElegir, etiqueta }: Props<T>) {
  return (
    <div className="tabs" role="tablist" aria-label={etiqueta}>
      {opciones.map((o) => (
        <button key={o.valor} role="tab" aria-selected={elegida === o.valor} onClick={() => alElegir(o.valor)}>
          {o.texto}
        </button>
      ))}
    </div>
  );
}
