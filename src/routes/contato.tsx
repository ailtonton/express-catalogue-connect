import { createFileRoute } from '@tanstack/react-router';
import { siteMeta } from '@/lib/site-meta';
import { CommercialForm } from '@/components/commercial-form';
import { ContactChannels } from '@/components/contact-channels';
import { LocationMap } from '@/components/location-map';
export const Route=createFileRoute('/contato')({component:Contact,head:()=>siteMeta('Contato','Fale com a 5maxx pelo WhatsApp, Instagram, YouTube ou telefone com ramais por setor. Estamos em Barueri, SP: R. Saracura, 203 - Jardim California.','/contato')});
function Contact(){return <main><ContactChannels/><LocationMap/><CommercialForm/></main>}
