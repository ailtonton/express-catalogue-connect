import { ArrowUpRight, Instagram, MessageCircle, Youtube } from 'lucide-react';
import { instagram, whatsapp, youtube } from '@/lib/site-meta';

const channels = [
 { href: whatsapp, Icon: MessageCircle, name: 'WhatsApp', handle: '(11) 99830-3432', note: 'Fale direto com o time comercial', className: 'channel-whatsapp', label: 'Falar no WhatsApp da 5maxx' },
 { href: instagram, Icon: Instagram, name: 'Instagram', handle: '@5maxxbyexfak', note: 'Bastidores, novidades e aplicações', className: 'channel-instagram', label: 'Ver o Instagram da 5maxx' },
 { href: youtube, Icon: Youtube, name: 'YouTube', handle: 'Vídeos e demonstrações', note: 'Inscreva-se no canal da 5maxx', className: 'channel-youtube', label: 'Assistir ao canal da 5maxx' },
];

export function ContactChannels() {
 return (
  <section className="site-width section" aria-label="Canais de atendimento da 5maxx">
   <p className="eyebrow text-primary">NOSSOS CANAIS</p>
   <h2 className="section-heading mt-5">Escolha por onde<br /><span className="text-primary">falar com a gente.</span></h2>
   <div className="channel-grid mt-9">
    {channels.map(({ href, Icon, name, handle, note, className, label }) => (
     <a key={name} href={href} target="_blank" rel="noreferrer" aria-label={label} className={`channel-card ${className}`}>
      <span className="channel-icon"><Icon size={26} /></span>
      <span className="channel-body">
       <strong>{name}</strong>
       <span className="channel-handle">{handle}</span>
       <span className="channel-note">{note}</span>
      </span>
      <ArrowUpRight className="channel-arrow" size={20} />
     </a>
    ))}
   </div>
  </section>
 );
}
