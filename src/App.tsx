// Planificar Semestre · SAGAA Académico Pre-Grado (FCyT - UMSS)
// Prototipo de alta fidelidad · IHC II-2026 · Grupo Bug Buster
import { EstadoProvider } from "./shared/context/EstadoContext";
import { AvisosProvider } from "./shared/ui/components/Avisos";
import { LayoutPrincipal } from "./layouts/LayoutPrincipal";
import { Rutas } from "./router/Rutas";

function App() {
  return (
    <EstadoProvider>
      <AvisosProvider>
        <LayoutPrincipal>
          <Rutas />
        </LayoutPrincipal>
      </AvisosProvider>
    </EstadoProvider>
  );
}

export default App;
