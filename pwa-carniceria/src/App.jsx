import { useState, useEffect, useRef } from 'react'; 
import gsap from 'gsap'; 
import Login from './Login'; 
import Registro from './Registro'; 
import OlvidePassword from './OlvidePassword';
import ResetearPassword from './ResetearPassword';
import { API_URL } from './config';

function App() {
  const [token, setToken] = useState(localStorage.getItem('jwtToken') || '');
  const [vistaAuth, setVistaAuth] = useState('login');
  const [carnes, setCarnes] = useState([]); 
  const [carrito, setCarrito] = useState([]); 
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [correo, setCorreo] = useState('');
  const [comprando, setComprando] = useState(false);

  const headerRef = useRef(null); 
  const titleRef = useRef(null); 
  const tarjetasRef = useRef([]); 

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has('token') && window.location.pathname.includes('/resetear')) {
      setVistaAuth('resetear');
    }
  }, []);

 useEffect(() => {
    if (token) {
      fetch(`${API_URL}/api/ventas/ver-disponibilidad`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
        .then(response => {
            if (response.status === 401) {
                handleLogout();
                throw new Error("Token expirado o inválido");
            }
          
            if (!response.ok) {
                throw new Error(`Error del servidor: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            
            if (Array.isArray(data)) {
                setCarnes(data);
            } else {
                console.error("El servidor no devolvió una lista de carnes:", data);
                setCarnes([]); 
            }
        })
        .catch(error => {
            console.error("Error de red:", error);
            setCarnes([]); 
        });

      gsap.fromTo(headerRef.current, 
        { opacity: 0, y: -20 }, 
        { opacity: 1, y: 0, duration: 1, ease: "power2.out" }
      );

      gsap.fromTo(titleRef.current, 
        { opacity: 0, x: -30 }, 
        { opacity: 1, x: 0, duration: 1, delay: 0.3, ease: "power2.out" }
      );
    }
  }, [token]);

  useEffect(() => {
    if (carnes.length > 0) {
      gsap.fromTo(tarjetasRef.current,
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: "power2.out" }
      );
    }
  }, [carnes]);

  const handleLogout = () => {
      localStorage.removeItem('jwtToken');
      setToken('');
      setCarnes([]);
      setCarrito([]); 
  };

  const agregarAlCarrito = (corte) => {
    setCarrito((prevCarrito) => {
      const existe = prevCarrito.find((item) => item.id === corte.id);
      if (existe) {
        return prevCarrito.map((item) =>
          item.id === corte.id 
            ? { ...item, cantidad: Math.min(item.cantidad + 1, corte.kilosDisponibles) } 
            : item
        );
      } else {
        return [...prevCarrito, { ...corte, cantidad: 1 }];
      }
    });
  };

  const quitarDelCarrito = (id) => {
    setCarrito(carrito.filter(item => item.id !== id));
  };

  const totalKilos = carrito.reduce((total, item) => total + item.cantidad, 0);
  const totalPrecio = carrito.reduce((total, item) => total + (item.cantidad * item.precioPorKilo), 0);

  if (!token) {
    if (vistaAuth === 'login') {
      return <Login setToken={setToken} setVista={setVistaAuth} />;
    } else if (vistaAuth === 'registro') {
      return <Registro setVista={setVistaAuth} />;
    } else if (vistaAuth === 'olvidePassword') {
      return <OlvidePassword setVista={setVistaAuth} />;
    } else if (vistaAuth === 'resetear') {
      return <ResetearPassword setVista={setVistaAuth} />;
    }
  }

  const procesarCompra = async () => {
    if (!correo) {
      alert("Por favor, ingresa tu correo para enviarte el recibo.");
      return;
    }

    setComprando(true);

    try {
      const response = await fetch(`${API_URL}/api/ventas/simular-compra`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: correo,
          articulos: carrito,
          total: totalPrecio
        })
      });

      if (response.ok) {
        alert(`se hizó la compra, El recibo se enviará a: ${correo}`);
        setCarrito([]);
        setIsCartOpen(false); 
        setCorreo(''); 
      } else {
        alert("Hubo un problema procesando la venta.");
      }
    } catch (error) {
      console.error("Error en la compra:", error);
    } finally {
      setComprando(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-800 font-sans selection:bg-red-800 selection:text-white pb-12 relative overflow-x-hidden">
      
      <header ref={headerRef} className="bg-white border-b border-stone-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-red-800 text-white p-2 rounded-lg shadow-md">
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 14h18M17 14l-1.5-6.5a2 2 0 00-2-1.5h-3a2 2 0 00-2 1.5L7 14m10 0v1a3 3 0 01-3 3h-4a3 3 0 01-3-3v-1" />
</svg>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-stone-900">
              Carnicería<span className="font-light text-red-800">  "El del Sombrero"</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setIsCartOpen(true)}
              className="relative text-stone-400 hover:text-red-800 transition-colors"
            >

              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
              </svg>
              {totalKilos > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-800 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm animate-pulse">
                  {totalKilos} kg
                </span>
              )}
            </button>

            <button onClick={handleLogout} className="text-stone-400 hover:text-red-800 transition-colors flex items-center gap-2 border-l border-stone-200 pl-6">
              <span className="text-sm font-medium">Salir</span>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div ref={titleRef} className="mb-10">
          <h2 className="text-3xl md:text-4xl font-bold text-stone-900">Catálogo de Carnes</h2>
          <p className="mt-2 text-lg text-stone-500">Calidad de exportación, Carne de Gran Calidad</p>
        </div>

        {carnes.length === 0 ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-800"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {carnes.map((corte, index) => (
              <article 
                key={corte.id} 
                ref={el => tarjetasRef.current[index] = el}
                className="bg-white rounded-2xl border border-stone-100 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col group"
              >
                <div className="h-40 bg-stone-100 relative overflow-hidden flex items-center justify-center">
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-200 to-transparent opacity-50"></div>
                  <span className="text-5xl group-hover:scale-110 transition-transform duration-500">🥩</span>
                  <div className="absolute top-3 right-3 bg-white px-2 py-1 rounded-md shadow-sm border border-stone-100">
                    <span className="text-xs font-bold text-green-600">En Stock</span>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-stone-900 leading-tight mb-2 group-hover:text-red-800 transition-colors">
                      {corte.nombreCorte}
                    </h3>
                    <p className="text-sm text-stone-500 mb-4">
                      Inventario: <span className="font-semibold text-stone-700">{corte.kilosDisponibles} kg</span>
                    </p>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-stone-100">
                    <div className="flex justify-between items-end mb-4">
                      <span className="text-xs font-medium text-stone-400 uppercase tracking-wider">Precio p/Kilo</span>
                      <span className="text-2xl font-black text-stone-900">${corte.precioPorKilo}</span>
                    </div>
                    
                    <button 
                      onClick={() => agregarAlCarrito(corte)}
                      className="w-full bg-stone-900 hover:bg-red-800 text-white font-medium py-3 px-4 rounded-xl transition-colors duration-300 flex items-center justify-center gap-2 active:scale-95"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
                      Agregar 1kg
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {isCartOpen && (
        <div 
          className="fixed inset-0 bg-black/40 z-50 transition-opacity backdrop-blur-sm"
          onClick={() => setIsCartOpen(false)}
        ></div>
      )}

      <div 
        className={`fixed inset-y-0 right-0 w-full max-w-md bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${isCartOpen ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="flex justify-between items-center p-6 border-b border-stone-100">
          <h2 className="text-2xl font-bold text-stone-900 flex items-center gap-2">
            Tu Pedido
            <span className="bg-red-100 text-red-800 text-sm py-1 px-3 rounded-full font-semibold">{totalKilos} kg</span>
          </h2>
          <button 
            onClick={() => setIsCartOpen(false)}
            className="text-stone-400 hover:text-red-800 transition-colors p-2 rounded-full hover:bg-red-50"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 bg-stone-50">
          {carrito.length === 0 ? (
            <div className="text-center text-stone-500 mt-10">
              <span className="text-6xl block mb-4 opacity-50">🛒</span>
              <p>Tu canasta está vacía</p>
              <p className="text-sm mt-2">Agrega algunos cortes para empezar</p>
            </div>
          ) : (
            <ul className="space-y-4">
              {carrito.map((item) => (
                <li key={item.id} className="bg-white p-4 rounded-xl border border-stone-200 shadow-sm flex items-center gap-4">
                  <div className="flex-1">
                    <h4 className="font-bold text-stone-900">{item.nombreCorte}</h4>
                    <p className="text-sm text-stone-500">{item.cantidad} kg x ${item.precioPorKilo}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-stone-900 mb-1">${item.cantidad * item.precioPorKilo}</p>
                    <button 
                      onClick={() => quitarDelCarrito(item.id)}
                      className="text-xs text-red-600 hover:text-red-800 font-medium uppercase tracking-wider"
                    >
                      Quitar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="p-6 bg-white border-t border-stone-100 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
          <div className="flex justify-between items-center mb-4">
            <span className="text-stone-500 font-medium">Total a pagar</span>
            <span className="text-3xl font-black text-stone-900">${totalPrecio.toFixed(2)}</span>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-stone-700 mb-1.5">
              Enviar recibo a:
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-stone-400">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
              </span>
              <input 
                type="email" 
                placeholder="ejemplo@correo.com"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-stone-200 focus:ring-2 focus:ring-red-800 focus:border-red-800 outline-none transition-all text-sm"
              />
            </div>
          </div>

          <button 
            onClick={procesarCompra}
            disabled={carrito.length === 0 || comprando}
            className={`w-full py-4 rounded-xl font-bold text-lg transition-all duration-300 flex justify-center items-center gap-2 ${
              carrito.length === 0 || comprando
              ? 'bg-stone-200 text-stone-400 cursor-not-allowed' 
              : 'bg-red-800 hover:bg-stone-900 text-white shadow-lg hover:shadow-xl active:scale-95'
            }`}
          >
            {comprando ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                Procesando...
              </>
            ) : (
              <>
                Finalizar Compra
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
              </>
            )}
          </button>
        </div>
      </div>

    </div>
  );
}

export default App;