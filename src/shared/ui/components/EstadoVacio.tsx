// Mensaje para cuando no hay nada que mostrar (sin resultados, sin grupos, etc.)
import type { ReactNode } from "react";
import { Icono } from "./Icono";

interface Props {
  icono: string;
  titulo: ReactNode;
  children?: ReactNode;
  acciones?: ReactNode;
  alto?: boolean; // más espacio arriba y abajo
  enTarjeta?: boolean;
}

export function EstadoVacio({ icono, titulo, children, acciones, alto, enTarjeta }: Props) {
  const contenido = (
    <div className="empty" style={alto ? { padding: "72px 20px" } : undefined}>
      <div className="ill">
        <Icono nombre={icono} tam={30} grosor={1.8} />
      </div>
      <h3>{titulo}</h3>
      {children && <p>{children}</p>}
      {acciones}
    </div>
  );
  return enTarjeta ? <div className="card">{contenido}</div> : contenido;
}

// Texto con la parte buscada subrayada
export function Resaltado({ partes, simple }: { partes: [string, string, string] | null; simple: string }) {
  if (!partes) return <>{simple}</>;
  return (
    <>
      {partes[0]}
      <mark style={{ background: "none", fontWeight: 700, color: "inherit", textDecoration: "underline" }}>
        {partes[1]}
      </mark>
      {partes[2]}
    </>
  );
}
