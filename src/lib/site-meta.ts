export function siteMeta(title: string, description: string, path: string) {
 return { meta: [{ title: `${title} | 5maxx · Grupo EXFAK` }, { name: 'description', content: description }, { property: 'og:title', content: `${title} | 5maxx` }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { property: 'og:url', content: path }, { name: 'twitter:card', content: 'summary_large_image' }], links: [{ rel: 'canonical', href: path }] };
}
export const phone = '(11) 3606-7676';
export const phoneHref = 'tel:+551136067676';
export const whatsapp = 'https://wa.me/5511998303432';
export const instagram = 'https://www.instagram.com/5maxxbyexfak';
export const linkedin = 'https://www.linkedin.com/company/exfak';
export const youtube = 'https://www.youtube.com/channel/UCEyNAiHDTdOBC2PUYUXU2Fg';
export type Ramal = { ramal: string; setor: string };
export const ramais: Ramal[] = [
 { ramal: '5', setor: 'Financeiro' },
 { ramal: '6', setor: 'Compras' },
 { ramal: '4', setor: 'Vendas' },
];
export const addressLine1 = 'R. Saracura, 203 - Jardim California';
export const addressLine2 = 'Barueri - SP, 06409-140';
export const addressFull = `${addressLine1}, ${addressLine2}`;
export const mapsEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(addressFull)}&z=16&output=embed`;
export const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressFull)}`;
