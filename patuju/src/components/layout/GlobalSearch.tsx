import { Search } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';

const routes: Array<{ terms: string[]; path: string }> = [
  { terms: ['cliente', 'client', 'socio'], path: '/clientes' },
  { terms: ['producto', 'product', 'sabor', 'variante'], path: '/productos' },
  { terms: ['pedido', 'order', 'venta'], path: '/pedidos' },
  { terms: ['reporte', 'report', 'grafico'], path: '/reportes' },
  { terms: ['promocion', 'promo'], path: '/promociones' },
  { terms: ['config', 'perfil', 'ajuste'], path: '/configuracion' },
  { terms: ['ayuda', 'help'], path: '/ayuda' },
  { terms: ['acerca', 'mision', 'vision', 'grupo', 'ojitos'], path: '/acerca-de' },
  { terms: ['principal', 'inicio', 'dashboard'], path: '/' },
];

export default function GlobalSearch({ compact = false }: { compact?: boolean }) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalized = query.trim().toLowerCase();
    if (!normalized) return;
    const match = routes.find((route) => route.terms.some((term) => normalized.includes(term)));
    navigate(match?.path ?? '/productos');
  };

  return (
    <search className={compact ? 'relative w-full' : 'relative hidden w-full max-w-md md:block'}>
      <form onSubmit={submit} role="search">
        <label className="visually-hidden" htmlFor={compact ? 'global-search-mobile' : 'global-search'}>
          Buscar módulos de Club Ojitos
        </label>
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a8a8a]"
          aria-hidden="true"
        />
        <input
          id={compact ? 'global-search-mobile' : 'global-search'}
          type="search"
          name="q"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar clientes, productos, módulos..."
          className="field-control min-h-11 bg-[#fbfbfa] pl-10"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
        />
      </form>
    </search>
  );
}
