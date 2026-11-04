import { Phone } from 'lucide-react';
import { phone, phoneHref, ramais } from '@/lib/site-meta';

export function PhoneRamais({ className = '', label = 'Ramais por setor' }: { className?: string; label?: string }) {
 return (
  <div className={`ramais ${className}`}>
   <a href={phoneHref} className="ramais-phone"><Phone size={15} /> {phone}</a>
   <p className="ramais-label">{label}</p>
   <ul className="ramais-list" aria-label="Ramais por setor">
    {ramais.map(r => (
     <li key={r.ramal} className="ramal">
      <span className="ramal-num">{r.ramal}</span>
      <span className="ramal-setor">{r.setor}</span>
     </li>
    ))}
   </ul>
  </div>
 );
}
