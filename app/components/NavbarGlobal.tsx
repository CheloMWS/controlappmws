'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client'; 

export default function NavbarGlobal() {
  const [user, setUser] = useState<any>(null);
  const [perfil, setPerfil] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [menuAbierto, setMenuAbierto] = useState(false); // Estado para el menú móvil
  const supabase = createClient();

  useEffect(() => {
    async function cargarDatos() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          setUser(user);
          const { data } = await supabase
            .from('profiles')
            .select('full_name, role')
            .eq('id', user.id)
            .single();
          setPerfil(data);
        }
      } catch (error) {
        console.error("Error cargando perfil:", error);
      } finally {
        setLoading(false);
      }
    }
    cargarDatos();
  }, []);

  async function cerrarSesion() {
    await supabase.auth.signOut();
    window.location.href = '/auth/login';
  }

  if (loading || !user) return null;

  const cerrarMenu = () => setMenuAbierto(false);

  return (
    <nav className="bg-[#111827] border-b border-gray-800/80 text-gray-200 px-4 sm:px-6 py-3.5 sm:py-4 shadow-xl sticky top-0 z-40">
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        <div className="flex items-center gap-6">
          {/* LOGO PRINCIPAL */}
          <Link 
            href={perfil?.role === 'client' ? '/necesidades/nueva' : '/protected'} 
            onClick={cerrarMenu}
            className="text-base sm:text-lg font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent tracking-wide"
          >
            ControlApp MWS
          </Link>
          
          {/* 💻 MENÚ ESCRITORIO (Igual al original, visible >= 640px) */}
          <div className="hidden sm:flex items-center gap-4 text-sm font-medium">
            {(perfil?.role === 'admin' || perfil?.role === 'developer') && (
              <Link href="/protected" className="text-gray-400 hover:text-gray-100 transition-colors">
                📋 Dashboard
              </Link>
            )}
            
            <Link href="/necesidades/nueva" className="text-gray-400 hover:text-gray-100 transition-colors">
              ➕ Reportar Necesidad
            </Link>
            
            {(perfil?.role === 'admin' || perfil?.role === 'developer') && (
              <Link href="/reportes" className="text-gray-400 hover:text-gray-100 transition-colors">
                📊 Reportes
              </Link>
            )}
            
            {perfil?.role === 'admin' && (
              <Link href="/admin" className="hover:text-gray-100 transition-colors bg-indigo-950/40 border border-indigo-900/40 px-3 py-1 rounded-xl text-xs text-indigo-400">
                ⚙️ Consola Admin
              </Link>
            )}
          </div>
        </div>
        
        {/* ACCIONES DERECHA */}
        <div className="flex items-center gap-2 sm:gap-4">
          <div className="text-right hidden md:block">
            <p className="text-xs font-semibold text-gray-300">{perfil?.full_name}</p>
            <p className="text-[10px] text-gray-500 uppercase tracking-wider font-bold">{perfil?.role}</p>
          </div>
          
          <button 
            onClick={cerrarSesion} 
            className="text-xs bg-red-950/20 hover:bg-red-950/50 border border-red-900/40 text-red-400 px-3 py-1.5 rounded-xl font-medium transition-all active:scale-95"
          >
            Salir ↗
          </button>

          {/* 📱 BOTÓN HAMBURGUESA (Visible solo en móvil < 640px) */}
          <button
            type="button"
            onClick={() => setMenuAbierto(!menuAbierto)}
            aria-label="Abrir menú de navegación"
            className="sm:hidden p-2 rounded-xl bg-[#1F2937]/80 border border-gray-700/80 text-gray-300 hover:text-white active:scale-95 transition-all"
          >
            {menuAbierto ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* 📱 PANEL DESPLEGABLE MÓVIL */}
      {menuAbierto && (
        <div className="sm:hidden mt-3 pt-3 border-t border-gray-800/80 flex flex-col gap-2 animate-fadeIn">
          {/* Info del usuario en móvil */}
          <div className="px-3 py-2 bg-[#0B0F19]/60 rounded-xl border border-gray-800/60 flex justify-between items-center mb-1">
            <span className="text-xs font-semibold text-gray-300 truncate">{perfil?.full_name}</span>
            <span className="text-[10px] text-indigo-400 bg-indigo-950/50 border border-indigo-900/50 px-2 py-0.5 rounded-md uppercase font-bold">
              {perfil?.role}
            </span>
          </div>

          {(perfil?.role === 'admin' || perfil?.role === 'developer') && (
            <Link 
              href="/protected" 
              onClick={cerrarMenu}
              className="px-3 py-2.5 rounded-xl text-sm font-medium text-gray-300 hover:bg-[#1F2937] active:bg-[#1F2937] transition-colors"
            >
              📋 Dashboard
            </Link>
          )}
          
          <Link 
            href="/necesidades/nueva" 
            onClick={cerrarMenu}
            className="px-3 py-2.5 rounded-xl text-sm font-medium text-gray-300 hover:bg-[#1F2937] active:bg-[#1F2937] transition-colors"
          >
            ➕ Reportar Necesidad
          </Link>
          
          {(perfil?.role === 'admin' || perfil?.role === 'developer') && (
            <Link 
              href="/reportes" 
              onClick={cerrarMenu}
              className="px-3 py-2.5 rounded-xl text-sm font-medium text-gray-300 hover:bg-[#1F2937] active:bg-[#1F2937] transition-colors"
            >
              📊 Reportes
            </Link>
          )}
          
          {perfil?.role === 'admin' && (
            <Link 
              href="/admin" 
              onClick={cerrarMenu}
              className="px-3 py-2.5 rounded-xl text-sm font-medium text-indigo-400 bg-indigo-950/40 border border-indigo-900/40 active:bg-indigo-900/40 transition-colors"
            >
              ⚙️ Consola Admin
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}
