import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { Search } from 'lucide-react';
export function HomeSearch({ compact = false }: { compact?: boolean }) {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  return <form role="search" className={`home-search ${compact ? 'compact' : ''}`} onSubmit={e => { e.preventDefault(); void navigate({ to: '/produtos', search: { q: q.trim() || undefined } }); }}>
    <Search size={16} className="text-muted-foreground" />
    <input aria-label="Buscar produtos" placeholder="Buscar ferramenta..." value={q} onChange={e => setQ(e.target.value)} />
    {!compact && <button type="submit">Buscar</button>}
  </form>;
}
