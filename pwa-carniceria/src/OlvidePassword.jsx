import { useState } from 'react';
import { API_URL } from './config';

function OlvidePassword({ setVista }) {
  const [email, setEmail] = useState('');
  const [mensaje, setMensaje] = useState({ texto: '', tipo: '' });
  const [loading, setLoading] = useState(false);

  const handleSolicitud = async (e) => {
    e.preventDefault();
    setMensaje({ texto: '', tipo: '' });
    setLoading(true);

   try {
   const response = await fetch(`${API_URL}/api/auth/olvide-password?email=${encodeURIComponent(email)}`, {
        method: 'GET', 
      });

      
      const dataText = await response.text();
      let data = {};

      
      if (dataText) {
          try {
              data = JSON.parse(dataText);
          } catch (e) {
              data = { mensaje: dataText }; 
          }
      }

     
      if (response.ok || response.status === 200) {
        setMensaje({ 
            texto: data.mensaje || 'Si el correo es válido, se han enviado las instrucciones.', 
            tipo: 'exito' 
        });
        setEmail('');
      } else {
        throw new Error(data.mensaje || 'Hubo un problema al procesar la solicitud.');
      }
    } catch (err) {
      setMensaje({ texto: err.message, tipo: 'error' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-stone-100">
        <div className="flex flex-col items-center justify-center gap-3 mb-6">
           <h2 className="text-2xl font-extrabold text-stone-900">Recuperar Contraseña</h2>
           <p className="text-center text-stone-500 font-medium">Ingresa tu correo y te enviaremos las instrucciones.</p>
        </div>

        {mensaje.texto && (
          <div className={`p-3 rounded-lg mb-4 text-center text-sm ${mensaje.tipo === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
            {mensaje.texto}
          </div>
        )}

        <form onSubmit={handleSolicitud} className="space-y-4">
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
          
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-red-800 hover:bg-stone-900 text-white font-medium py-3 px-4 rounded-xl transition-colors duration-300 mt-4"
          >
            {loading ? 'Enviando...' : 'Enviar Enlace'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button 
            onClick={() => setVista('login')} 
            className="text-sm font-bold text-stone-500 hover:text-red-800 transition-colors"
          >
            Volver al Inicio de Sesión
          </button>
        </div>
      </div>
    </div>
  );
}

export default OlvidePassword;