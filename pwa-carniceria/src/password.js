const SECUENCIAS = 'abcdefghijklmnopqrstuvwxyz|0123456789|qwertyuiop|asdfghjkl|zxcvbnm';
const COMUNES = ['password', 'contrasena', 'qwerty', 'asdfgh', 'zxcvbn', '123456', '654321', 'iloveyou', 'teamo',
  'admin', 'welcome', 'bienvenido', 'letmein', 'dragon', 'monkey', 'football', 'futbol', 'america', 'mexico',
  'princesa', 'superman', 'batman', 'carniceria', 'primecuts', 'sombrero', 'abc123', 'secreto'];

const normalizar = (texto) => texto.toLowerCase()
  .replaceAll('0', 'o').replaceAll('1', 'i').replaceAll('3', 'e').replaceAll('4', 'a')
  .replaceAll('5', 's').replaceAll('7', 't').replaceAll('@', 'a').replaceAll('$', 's')
  .replaceAll('!', 'i').replaceAll('ñ', 'n');

const tieneSecuencia = (texto) => {
  for (let i = 0; i + 4 <= texto.length; i++) {
    const tramo = texto.slice(i, i + 4);
    if (SECUENCIAS.includes(tramo) || SECUENCIAS.includes([...tramo].reverse().join(''))) return true;
  }
  return false;
};

const contieneDato = (password, dato) => {
  const limpio = (dato || '').trim().toLowerCase();
  return limpio.length >= 3 && password.toLowerCase().includes(limpio);
};

export function evaluarPassword(password, username = '', email = '') {
  const usuarioCorreo = email.includes('@') ? email.split('@')[0] : '';
  const bytes = new TextEncoder().encode(password).length;
  const reglas = [
    { texto: 'Entre 10 y 72 caracteres', ok: password.length >= 10 && bytes <= 72 },
    { texto: 'Una letra mayúscula', ok: /\p{Lu}/u.test(password) },
    { texto: 'Una letra minúscula', ok: /\p{Ll}/u.test(password) },
    { texto: 'Un número', ok: /\d/.test(password) },
    { texto: 'Un símbolo (! # $ % & * ?)', ok: /[^\p{L}\p{N}]/u.test(password) },
    { texto: 'Sin tu usuario ni tu correo', ok: password.length > 0 && !contieneDato(password, username) && !contieneDato(password, usuarioCorreo) },
    { texto: 'Sin secuencias (1234, abcd) ni repeticiones (aaa)', ok: password.length > 0 && !tieneSecuencia(password.toLowerCase()) && !/(.)\1\1/.test(password) },
    { texto: 'Que no sea una contraseña común', ok: password.length > 0 && !COMUNES.some((c) => normalizar(password).includes(c)) },
  ];
  const cumplidas = reglas.filter((r) => r.ok).length;
  const extra = Math.min(2, Math.max(0, Math.floor((password.length - 10) / 4)));
  const base = password.length < 10 ? Math.min(3, cumplidas) : cumplidas;
  const puntaje = password ? Math.min(10, base + extra) : 0;
  return { reglas, valida: cumplidas === reglas.length, puntaje };
}

export function generarPassword(username = '', email = '') {
  const grupos = ['ABCDEFGHJKLMNPQRSTUVWXYZ', 'abcdefghijkmnopqrstuvwxyz', '23456789', '!#$%&*?-_.+='];
  const todos = grupos.join('');
  const azar = (max) => crypto.getRandomValues(new Uint32Array(1))[0] % max;
  for (;;) {
    const letras = grupos.map((g) => g[azar(g.length)]);
    while (letras.length < 16) letras.push(todos[azar(todos.length)]);
    for (let i = letras.length - 1; i > 0; i--) {
      const j = azar(i + 1);
      [letras[i], letras[j]] = [letras[j], letras[i]];
    }
    const candidata = letras.join('');
    if (evaluarPassword(candidata, username, email).valida) return candidata;
  }
}
