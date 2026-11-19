import { useState, useEffect } from 'react';
import { API_URL } from './config';
import ReglasPassword from './ReglasPassword';
import { evaluarPassword, generarPassword } from './password';

function ResetearPassword({ setVista }) {
  const [nuevaPassword, setNuevaPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');
  const [mensaje, setMensaje] = useState({ texto: '', tipo: '' });
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState('');
  const [errores, setErrores] = useState([]);
  const [mostrar, setMostrar] = useState(false);
  const passwordValida = evaluarPassword(nuevaPassword).valida;

 
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const tokenUrl = urlParams.get('token');
    if (tokenUrl) {
      setToken(tokenUrl);
    } else {
      setMensaje({ texto: 'Enlace inválido. Falla el token de seguridad.', tipo: 'error' });
    }
  }, []);

  const handleReset = async (e) => {
    e.preventDefault();
    setMensaje({ texto: '', tipo: '' });

    if (!token) {
        setMensaje({ texto: 'No se detectó un token válido.', tipo: 'error' });
        return;
    }

    setErrores([]);

    if (!passwordValida) {
      setMensaje({ texto: 'La contraseña todavía no cumple todas las reglas.', tipo: 'error' });
      return;
    }

    if (nuevaPassword !== confirmarPassword) {
      setMensaje({ texto: 'Las contraseñas no coinciden.', tipo: 'error' });
      return;
    }

    setLoading(true);

   try {
      const response = await fetch(`${API_URL}/api/auth/resetear-password?token=${token}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ nuevaPassword }),
      });

      // 1. Cambiamos dataText por data y usamos .json()
      const data = await response.json(); 

      if (response.ok) {
        // 2. Aquí accedemos a la propiedad .mensaje que definimos en Java
        setMensaje({ texto: data.mensaje, tipo: 'exito' }); 
        setNuevaPassword('');
        setConfirmarPassword('');
        setMostrar(false);
      } else {
        // 3. También lo ajustamos para los errores
        setErrores(data.errores || []);
        throw new Error(data.mensaje || 'Hubo un problema al restablecer la contraseña.');
      }
    } catch (err) {
      // Si el error viene del throw de arriba, ya traerá solo el texto
      setMensaje({ texto: err.message, tipo: 'error' });
    } finally {
      setLoading(false);
    }
  }
  
  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-stone-100">
        <div className="flex flex-col items-center justify-center gap-3 mb-6">
           <h2 className="text-2xl font-extrabold text-stone-900">Nueva Contraseña</h2>
           <p className="text-center text-stone-500 font-medium">Ingresa tu nueva contraseña para acceder.</p>
        </div>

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

        <form onSubmit={handleReset} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Nueva Contraseña</label>
            <input 
              type={mostrar ? 'text' : 'password'} 
              required
              autoComplete="new-password"
              className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:ring-2 focus:ring-red-800 focus:border-red-800 outline-none transition-all"
              value={nuevaPassword}
              onChange={(e) => setNuevaPassword(e.target.value)}
            />
            <ReglasPassword password={nuevaPassword} />
            <div className="flex justify-between mt-2">
              <button type="button" onClick={() => { const p = generarPassword(); setNuevaPassword(p); setConfirmarPassword(p); setMostrar(true); }} className="text-xs font-bold text-red-800 hover:underline">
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
              value={confirmarPassword}
              onChange={(e) => setConfirmarPassword(e.target.value)}
            />
            {confirmarPassword && confirmarPassword !== nuevaPassword && (
              <p className="text-xs text-red-700 mt-1">Las contraseñas no coinciden</p>
            )}
          </div>
          
          <button 
            type="submit" 
            disabled={loading || !token || !passwordValida || nuevaPassword !== confirmarPassword}
            className={`w-full font-medium py-3 px-4 rounded-xl transition-colors duration-300 mt-4 ${(!token || loading || !passwordValida || nuevaPassword !== confirmarPassword) ? 'bg-stone-300 text-stone-500 cursor-not-allowed' : 'bg-red-800 hover:bg-stone-900 text-white'}`}
          >
            {loading ? 'Guardando...' : 'Restablecer Contraseña'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button 
            onClick={() => setVista('login')} 
            className="text-sm font-bold text-stone-500 hover:text-red-800 transition-colors"
          >
            Ir a Iniciar Sesión
          </button>
        </div>
      </div>
    </div>
  );
}

export default ResetearPassword;