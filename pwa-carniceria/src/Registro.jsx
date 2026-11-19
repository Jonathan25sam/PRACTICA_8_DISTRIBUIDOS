import { useState } from 'react';
import { API_URL } from './config';
import ReglasPassword from './ReglasPassword';
import { evaluarPassword, generarPassword } from './password';

function Registro({ setVista }) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [mensaje, setMensaje] = useState({ texto: '', tipo: '' });
  const [loading, setLoading] = useState(false);
  const [errores, setErrores] = useState([]);
  const [mostrar, setMostrar] = useState(false);
  const passwordValida = evaluarPassword(password, username, email).valida;

  const handleRegistro = async (e) => {
    e.preventDefault();
    setMensaje({ texto: '', tipo: '' });
    setErrores([]);

    if (!passwordValida) {
      setMensaje({ texto: 'La contraseña todavía no cumple todas las reglas.', tipo: 'error' });
      return;
    }

    if (password !== confirmPassword) {
      setMensaje({ texto: 'Las contraseñas no coinciden', tipo: 'error' });
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/registrar`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, email, password }),
      });

      if (!response.ok) {
        const texto = await response.text();
        let data;
        try { data = JSON.parse(texto); } catch { data = { mensaje: texto }; }
        setErrores(data.errores || []);
        throw new Error(data.mensaje || 'Hubo un problema al registrar el usuario');
      }

      const dataText = await response.text(); 
      
      setMensaje({ texto: dataText, tipo: 'exito' });
      
      setUsername('');
      setEmail('');
      setPassword('');
      setConfirmPassword('');
      setMostrar(false);
      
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
            <h1 className="text-3xl font-extrabold text-stone-900">Nuevo<span className="font-light text-red-800">Corte</span></h1>
        </div>
        
        <p className="text-center text-stone-500 mb-6 font-medium">Crea tu cuenta en PrimeCuts</p>

        {mensaje.texto && (
          <div className={`p-3 rounded-lg mb-4 text-center text-sm ${mensaje.tipo === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
            {mensaje.texto}
          </div>
        )}

        {errores.length > 0 && (
          <ul className="mb-4 -mt-2 p-3 rounded-lg bg-red-50 text-red-700 text-xs list-disc list-inside space-y-1">
            {errores.map((e) => <li key={e}>{e}</li>)}
          </ul>
        )}

        <form onSubmit={handleRegistro} className="space-y-4">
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
            <label className="block text-sm font-medium text-stone-700 mb-1">Correo Electrónico</label>
            <input 
              type="email" 
              required
              className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:ring-2 focus:ring-red-800 focus:border-red-800 outline-none transition-all"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Contraseña</label>
            <input 
              type={mostrar ? 'text' : 'password'} 
              required
              autoComplete="new-password"
              className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:ring-2 focus:ring-red-800 focus:border-red-800 outline-none transition-all"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <ReglasPassword password={password} username={username} email={email} />
            <div className="flex justify-between mt-2">
              <button type="button" onClick={() => { const p = generarPassword(username, email); setPassword(p); setConfirmPassword(p); setMostrar(true); }} className="text-xs font-bold text-red-800 hover:underline">
                Generar contraseña segura
              </button>
              <button type="button" onClick={() => setMostrar(!mostrar)} className="text-xs font-medium text-stone-500 hover:text-stone-900">
                {mostrar ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Confirmar Contraseña</label>
            <input 
              type={mostrar ? 'text' : 'password'} 
              required
              autoComplete="new-password"
              className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:ring-2 focus:ring-red-800 focus:border-red-800 outline-none transition-all"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            {confirmPassword && confirmPassword !== password && (
              <p className="text-xs text-red-700 mt-1">Las contraseñas no coinciden</p>
            )}
          </div>
          
          <button 
            type="submit" 
            disabled={loading || !passwordValida || password !== confirmPassword}
            className="w-full bg-red-800 hover:bg-stone-900 text-white font-medium py-3 px-4 rounded-xl transition-colors duration-300 mt-2 disabled:bg-stone-300 disabled:text-stone-500 disabled:cursor-not-allowed"
          >
            {loading ? 'Registrando...' : 'Crear Cuenta'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-stone-500">
            ¿Ya tienes cuenta?{' '}
            <button 
              onClick={() => setVista('login')} 
              className="font-bold text-red-800 hover:underline"
            >
              Inicia sesión aquí
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Registro;