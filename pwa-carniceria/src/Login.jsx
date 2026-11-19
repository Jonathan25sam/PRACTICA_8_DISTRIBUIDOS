import { useState } from 'react';
import { API_URL } from './config';

function Login({ setToken, setVista }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [mensaje, setMensaje] = useState({ texto: '', tipo: '' });
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setMensaje({ texto: '', tipo: '' });
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      const dataText = await response.text();

      if (!response.ok) {
        throw new Error(dataText || 'Credenciales inválidas');
      }

      try {
        const dataJson = JSON.parse(dataText);
        if (dataJson.token) {
          localStorage.setItem('jwtToken', dataJson.token);
          setToken(dataJson.token);
        } else {
          throw new Error('No se recibió el token');
        }
      } catch (e) {
        throw new Error(dataText);
      }

    } catch (err) {
      setMensaje({ texto: err.message, tipo: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-stone-100">
        <div className="flex items-center justify-center gap-3 mb-6">
            <div className="bg-red-800 text-white p-2 rounded-lg shadow-md">
             <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 14h18M17 14l-1.5-6.5a2 2 0 00-2-1.5h-3a2 2 0 00-2 1.5L7 14m10 0v1a3 3 0 01-3 3h-4a3 3 0 01-3-3v-1" />
</svg>
            </div>
            <h1 className="text-3xl font-extrabold text-stone-900">Prime<span className="font-light text-red-800">Cuts</span></h1>
        </div>
        
        <p className="text-center text-stone-500 mb-6 font-medium">Inicia sesión en tu cuenta</p>

        {mensaje.texto && (
          <div className={`p-3 rounded-lg mb-4 text-center text-sm ${mensaje.tipo === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
            {mensaje.texto}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Usuario</label>
            <input 
              type="text" 
              required
              className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:ring-2 focus:ring-red-800 focus:border-red-800 outline-none transition-all"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Contraseña</label>
            <input 
              type="password" 
              required
              className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:ring-2 focus:ring-red-800 focus:border-red-800 outline-none transition-all"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-stone-900 hover:bg-red-800 text-white font-medium py-3 px-4 rounded-xl transition-colors duration-300 mt-2"
          >
            {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
          </button>
        </form>

        <div className="mt-4 text-center">
          <button 
            onClick={() => setVista('olvidePassword')} 
            className="text-sm font-medium text-stone-500 hover:text-red-800 transition-colors"
          >
            ¿Olvidaste tu contraseña?
          </button>
        </div>

        <div className="mt-6 pt-6 border-t border-stone-100 text-center">
          <p className="text-sm text-stone-500">
            ¿Eres nuevo en PrimeCuts?{' '}
            <button 
              onClick={() => setVista('registro')} 
              className="font-bold text-red-800 hover:underline"
            >
              Crea tu cuenta aquí
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;