import { ArrowUpRight, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PhoneRamais } from '@/components/phone-ramais';
import { addressLine1, addressLine2, mapsEmbedUrl, mapsLink } from '@/lib/site-meta';

export function LocationMap() {
 return (
  <section className="site-width section" aria-label="Endereço da 5maxx em Barueri">
   <div className="map-panel">
    <div className="map-info">
     <p className="eyebrow text-primary">ONDE ESTAMOS</p>
     <h2 className="section-heading mt-4">BARUERI<br /><span className="text-primary">SÃO PAULO.</span></h2>
     <address className="map-address">
      <MapPin size={17} className="shrink-0 text-primary" />
      <span>{addressLine1}<br />{addressLine2}</span>
     </address>
     <PhoneRamais className="mt-6" />
     <Button variant="line" asChild className="mt-6">
      <a href={mapsLink} target="_blank" rel="noreferrer">Abrir no Google Maps <ArrowUpRight /></a>
     </Button>
    </div>
    <div className="map-frame">
     <iframe
      title="Mapa Google: R. Saracura, 203 - Jardim California, Barueri - SP"
      src={mapsEmbedUrl}
      loading="lazy"
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
     />
    </div>
   </div>
  </section>
 );
}
