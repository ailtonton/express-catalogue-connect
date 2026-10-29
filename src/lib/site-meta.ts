export function siteMeta(title: string, description: string, path: string) {
 return { meta: [{ title: `${title} | 5maxx · Grupo EXFAK` }, { name: 'description', content: description }, { property: 'og:title', content: `${title} | 5maxx` }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { property: 'og:url', content: path }, { name: 'twitter:card', content: 'summary_large_image' }], links: [{ rel: 'canonical', href: path }] };
}
export const whatsapp = 'https://wa.me/5511998303432';
export const instagram = 'https://www.instagram.com/5maxxbyexfak';
export const linkedin = 'https://www.linkedin.com/company/exfak';
export const youtube = 'https://www.youtube.com/channel/UCEyNAiHDTdOBC2PUYUXU2Fg';
