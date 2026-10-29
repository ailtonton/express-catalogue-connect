import { createFileRoute } from '@tanstack/react-router';
import { siteMeta } from '@/lib/site-meta';
import { CommercialForm } from '@/components/commercial-form';
import { ContactChannels } from '@/components/contact-channels';
export const Route=createFileRoute('/contato')({component:Contact,head:()=>siteMeta('Contato','Fale com a 5maxx pelo WhatsApp, Instagram ou YouTube. Tire dúvidas sobre ferramentas, aplicações e disponibilidade.','/contato')});
function Contact(){return <main><div className="site-width page-heading"><p className="eyebrow text-primary">CONEXÕES QUE TRANSFORMAM</p><h1 className="mt-5">Seu próximo projeto<br/><span className="text-primary">começa aqui.</span></h1></div><ContactChannels/><CommercialForm/></main>}
