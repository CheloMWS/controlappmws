'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '../../../lib/supabase/client'; 

function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const supabase = createClient();

      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        setErrorMsg(
          authError.message === "Invalid login credentials" 
            ? "Contraseña o correo incorrectos" 
            : authError.message
        );
        setLoading(false);
        return;
      }

      router.push('/protected');
      router.refresh();
      
    } catch (err: any) {
      setErrorMsg('Error de comunicación con el sistema de autenticación.');
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md w-full bg-[#111827] rounded-2xl border border-gray-800/80 p-6 sm:p-8 shadow-2xl space-y-6">
      <div className="text-center">
        <Link 
          href="/" 
          className="text-xs text-indigo-400 hover:underline inline-block mb-3 py-1 px-2"
        >
          ← Volver al inicio
        </Link>
        <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
          ControlApp MWS ⚡
        </h1>
        <p className="text-xs text-gray-400 mt-1">
          Ingresa con tus credenciales de acceso
        </p>
      </div>

      {errorMsg && (
        <div className="bg-red-950/40 border border-red-900/50 text-red-400 text-xs p-3 rounded-xl text-center break-words">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
            Correo
          </label>
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={loading}
            className="w-full p-3 border rounded-xl bg-[#1F2937] border-gray-800 text-gray-200 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
            Contraseña
          </label>
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={loading}
            className="w-full p-3 border rounded-xl bg-[#1F2937] border-gray-800 text-gray-200 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-700 text-white font-semibold py-3.5 sm:py-3 px-4 rounded-xl text-sm transition-all active:scale-[0.98]"
        >
          {loading ? 'Iniciando sesión...' : 'Entrar al Sistema'}
        </button>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-dvh bg-[#0B0F19] text-gray-100 flex flex-col items-center justify-center p-4 sm:p-6 font-sans">
      <Suspense fallback={<div className="text-xs text-gray-400">Cargando...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}











