import { Link } from "react-router";

export const NotFound = () => {
  return (
    <section className="max-w-2xl space-y-3">
      <p className="text-sm font-medium text-primary">Error 404</p>
      <h1 className="text-2xl font-semibold tracking-tight">
        Página no encontrada
      </h1>
      <p className="text-muted-foreground">
        La dirección que abriste no existe.
      </p>
      <Link
        to="/planificar"
        className="inline-block rounded-sm text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        Volver a planificar
      </Link>
    </section>
  );
};
