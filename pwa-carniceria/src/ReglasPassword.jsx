import { evaluarPassword } from './password';

const NIVELES = [
  { hasta: 3, texto: 'Muy débil', color: 'bg-red-600' },
  { hasta: 6, texto: 'Débil', color: 'bg-orange-500' },
  { hasta: 7, texto: 'Aceptable', color: 'bg-yellow-500' },
  { hasta: 9, texto: 'Fuerte', color: 'bg-green-600' },
  { hasta: 10, texto: 'Muy fuerte', color: 'bg-green-700' },
];

function ReglasPassword({ password, username, email }) {
  const { reglas, valida, puntaje } = evaluarPassword(password, username, email);
  const nivel = valida ? NIVELES[puntaje >= 10 ? 4 : 3] : NIVELES.find((n) => puntaje <= n.hasta);

  return (
    <div className="mt-2 space-y-2">
      <div className="flex items-center gap-2">
        <div className="flex-1 h-2 bg-stone-200 rounded-full overflow-hidden">
          <div className={`h-full transition-all duration-300 ${nivel.color}`} style={{ width: `${puntaje * 10}%` }} />
        </div>
        <span className="text-xs font-medium text-stone-600 w-20 text-right">{password ? nivel.texto : ''}</span>
      </div>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1">
        {reglas.map((r) => (
          <li key={r.texto} className={`text-xs flex items-start gap-1 ${r.ok ? 'text-green-700' : 'text-stone-400'}`}>
            <span aria-hidden="true">{r.ok ? '✓' : '○'}</span>
            <span>{r.texto}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default ReglasPassword;
