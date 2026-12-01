'use client';

interface Props {
  nombreCliente?: string;
}

export default function BotonImprimir({ nombreCliente }: Props) {
  const handlePrint = () => {
    const tituloOriginal = document.title;
    const sufijo = nombreCliente ? nombreCliente : 'Todos los clientes';
    
    // Cambia el título de la página para que "Guardar como PDF" sugiera este nombre
    document.title = `ControlappMWS - ${sufijo}`;
    
    window.print();

    // Restaura el título original después de abrir el diálogo de impresión
    setTimeout(() => {
      document.title = tituloOriginal;
    }, 500);
  };

  return (
    <button
      onClick={handlePrint}
      className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 px-5 rounded-xl text-sm transition-all shadow-lg active:scale-95 flex items-center gap-2 cursor-pointer"
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
      </svg>
      Imprimir / Guardar PDF
    </button>
  );
}
