import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
// 👈 Importamos nuestro nuevo componente de cliente de forma segura
//import FormattedDate from '../components/FormattedDate';

export default async function DashboardPage() {
  const supabase = await createClient();

  // 1. 🔒 BLOQUEO DE SEGURIDAD GENERAL
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return redirect('/auth/login');
  }

  // 2. 🛡️ FILTRO DE ROLES ESTRICTO
  const { data: perfil } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (perfil?.role !== 'developer' && perfil?.role !== 'admin') {
    return redirect('/necesidades/nueva');
  }

  // 3. OBTENER LOS DATOS
  const { data: necesidades, error } = await supabase
    .from('needs')
    .select(`
      id,
      description,
      status,
      date,
      image_url,
      clients ( name ),
      profiles ( name )
    `)
    .order('date', { ascending: false });

  // Helper para los colores de estado (evita repetir código entre móvil y PC)
  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'recibida':
        return 'bg-blue-950/60 text-blue-400 border border-blue-900/50';
      case 'sin analizar':
        return 'bg-purple-950/60 text-purple-400 border border-purple-900/50';
      case 'analizada':
        return 'bg-indigo-950/60 text-indigo-400 border border-indigo-900/50';
      case 'en proceso':
        return 'bg-yellow-950/60 text-yellow-400 border border-yellow-900/50';
      case 'terminado':
        return 'bg-emerald-950/60 text-emerald-400 border border-emerald-900/50';
      default:
        return 'bg-gray-800 text-gray-400';
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-gray-100 p-4 sm:p-6 font-sans">
      <div className="max-w-6xl mx-auto mt-2 sm:mt-6">
        
        {/* ENCABEZADO ADAPTABLE */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6 sm:mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Panel de Requerimientos
            </h1>
            <p className="text-xs sm:text-sm text-gray-400 mt-1">
              Monitoreo y trazabilidad de necesidades en tiempo real.
            </p>
          </div>
          
          <div className="flex items-center">
            <Link 
              href="/necesidades/nueva" 
              className="w-full sm:w-auto text-center bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 px-5 rounded-xl transition-all duration-200 shadow-lg shadow-indigo-600/20 active:scale-95 text-sm"
            >
              + Nueva Necesidad
            </Link>
          </div>
        </div>

        {error && (
          <p className="text-red-400 bg-red-950/30 border border-red-900/50 p-4 rounded-xl mb-4 text-sm">
            Error al cargar datos: {error.message}
          </p>
        )}

        {necesidades?.length === 0 ? (
          <p className="text-gray-400 bg-[#111827] p-8 sm:p-12 text-center rounded-2xl border border-dashed border-gray-800 text-sm">
            No hay necesidades registradas todavía.
          </p>
        ) : (
          <>
            {/* 📱 VISTA MÓVIL: TARJETAS (Visible solo en pantallas chicas < 768px) */}
            <div className="grid grid-cols-1 gap-4 md:hidden">
              {necesidades?.map((item: any) => (
                <div 
                  key={item.id} 
                  className="bg-[#111827] p-4 rounded-2xl border border-gray-800/80 shadow-lg flex flex-col gap-3"
                >
                  {/* Fila superior: Cliente y Estado */}
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h2 className="font-bold text-gray-100 text-base leading-tight">
                        {item.clients?.name || 'Sin cliente'}
                      </h2>
                      <p className="text-xs text-gray-400 mt-0.5">
                        Por: <span className="text-gray-300">{item.profiles?.name || 'Sistema / Desconocido'}</span>
                      </p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide uppercase whitespace-nowrap ${getStatusStyle(item.status)}`}>
                      {item.status}
                    </span>
                  </div>

                  {/* Descripción */}
                  <p className="text-gray-400 text-sm line-clamp-2 bg-[#0B0F19]/50 p-2.5 rounded-xl border border-gray-800/40">
                    {item.description}
                  </p>

                  {/* Fila inferior: Fecha y Botón */}
                  <div className="flex justify-between items-center pt-1">
                    <span className="text-xs text-gray-500 font-medium">
                      {/* Fecha si decidís habilitar FormattedDate */}
                    </span>
                    <Link 
                      href={`/necesidades/${item.id}`} 
                      className="text-indigo-400 hover:text-indigo-300 font-semibold text-xs bg-indigo-950/50 border border-indigo-900/60 rounded-xl px-4 py-2 active:scale-95 transition-all"
                    >
                      Gestionar →
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {/* 💻 VISTA ESCRITORIO: TABLA ORIGINAL (Oculta en móvil, visible >= 768px) */}
            <div className="hidden md:block bg-[#111827] rounded-2xl border border-gray-800/60 overflow-hidden shadow-xl shadow-black/40">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#1F2937]/50 text-gray-400 font-semibold text-xs uppercase tracking-wider border-b border-gray-800/80">
                    <th className="p-4 pl-6">Fecha de Envío</th>
                    <th className="p-4">Cliente</th>
                    <th className="p-4">Ingresado por</th>
                    <th className="p-4">Descripción</th>
                    <th className="p-4">Estado</th>
                    <th className="p-4 pr-6 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800/60">
                  {necesidades?.map((item: any) => (
                    <tr key={item.id} className="hover:bg-[#1F2937]/30 transition-colors">
                      <td className="p-4 pl-6 text-sm text-gray-400 font-medium">
                        {/* Aquí llamamos al formateador de cliente de manera segura */}
                      </td>
                      <td className="p-4 font-semibold text-gray-200">{item.clients?.name || 'Sin cliente'}</td>
                      <td className="p-4 text-sm text-gray-300 font-medium">{item.profiles?.name || 'Sistema / Desconocido'}</td>
                      <td className="p-4 text-gray-400 max-w-xs truncate text-sm">{item.description}</td>
                      <td className="p-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase ${getStatusStyle(item.status)}`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="p-4 pr-6 text-right">
                        <Link 
                          href={`/necesidades/${item.id}`} 
                          className="text-indigo-400 hover:text-indigo-300 font-semibold text-sm bg-indigo-950/40 border border-indigo-900/60 rounded-xl px-4 py-1.5 hover:bg-indigo-900/40 transition-all inline-block"
                        >
                          Gestionar →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
