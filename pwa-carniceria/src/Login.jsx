import { useState } from 'react';

function Login({ setToken, setVista}) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:8080/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      if (!response.ok) {
        throw new Error('Credenciales incorrectas');
      }

      const data = await response.json();
      
      
      localStorage.setItem('jwtToken', data.token);
      
     
      setToken(data.token);
      
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

 return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-stone-100">
        <div className="flex items-center justify-center gap-3 mb-8">
            <div className="bg-red-800 text-white p-2 rounded-lg shadow-md">
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 14h18M17 14l-1.5-6.5a2 2 0 00-2-1.5h-3a2 2 0 00-2 1.5L7 14m10 0v1a3 3 0 01-3 3h-4a3 3 0 01-3-3v-1" />
</svg>
            </div>
            <h1 className="text-3xl font-extrabold text-stone-900">Prime<span className="font-light text-red-800">Cuts</span></h1>
        </div>

        {error && <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4 text-center text-sm">{error}</div>}

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2">Usuario</label>
            <input 
              type="text" 
              required
              className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:ring-2 focus:ring-red-800 focus:border-red-800 outline-none transition-all"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2">Contraseña</label>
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
            className="w-full bg-stone-900 hover:bg-red-800 text-white font-medium py-3 px-4 rounded-xl transition-colors duration-300 flex justify-center items-center"
          >
            {loading ? 'Entrando...' : 'Iniciar Sesión'}
          </button>
        </form>

        
        <div className="mt-6 text-center border-t border-stone-100 pt-6">
          <p className="text-sm text-stone-500">
            ¿Eres nuevo en PrimeCuts?{' '}
            <button 
              type="button"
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