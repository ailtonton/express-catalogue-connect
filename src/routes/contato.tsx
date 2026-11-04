import { createFileRoute } from '@tanstack/react-router';
import { siteMeta } from '@/lib/site-meta';
import { CommercialForm } from '@/components/commercial-form';
import { ContactChannels } from '@/components/contact-channels';
import { LocationMap } from '@/components/location-map';
export const Route=createFileRoute('/contato')({component:Contact,head:()=>siteMeta('Contato','Fale com a 5maxx pelo WhatsApp, Instagram, YouTube ou telefone com ramais por setor. Estamos em Barueri, SP: R. Saracura, 203 - Jardim California.','/contato')});
function Contact(){return <main><div className="site-width page-heading"><p className="eyebrow text-primary">CONEXÕES QUE TRANSFORMAM</p><h1 className="mt-5">Seu próximo projeto<br/><span className="text-primary">começa aqui.</span></h1></div><ContactChannels/><LocationMap/><CommercialForm/></main>}
