export function siteMeta(title: string, description: string, path: string) {
 return { meta: [{ title: `${title} | 5maxx · Grupo EXFAK` }, { name: 'description', content: description }, { property: 'og:title', content: `${title} | 5maxx` }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { property: 'og:url', content: path }, { name: 'twitter:card', content: 'summary_large_image' }], links: [{ rel: 'canonical', href: path }] };
}
export const whatsapp = 'https://wa.me/551129718800';
