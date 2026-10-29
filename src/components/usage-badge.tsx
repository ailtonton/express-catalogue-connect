import { Palette, Car, Presentation } from 'lucide-react';
import { usages } from '@/data/usages';

const icons = { decorativo: Palette, automotivo: Car, 'comunicacao-visual': Presentation } as const;

export function UsageBadge({ id }: { id: string }) {
  const u = usages.find(x => x.id === id);
  if (!u) return null;
  const Icon = icons[u.id];
  return <span className={`usage-badge usage-${u.id}`}><Icon size={13} /><span className="usage-sep" />{u.name}</span>;
}

export function UsageBadges({ ids }: { ids: string[] }) {
  if (!ids.length) return null;
  return <div className="usage-badges">{ids.map(id => <UsageBadge key={id} id={id} />)}</div>;
}
