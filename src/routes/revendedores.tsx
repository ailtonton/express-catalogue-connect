import { createFileRoute } from '@tanstack/react-router';
import { siteMeta } from '@/lib/site-meta';
import { CommercialForm } from '@/components/commercial-form';
export const Route=createFileRoute('/revendedores')({component:Reseller,head:()=>siteMeta('Seja um revendedor','Torne-se um parceiro 5maxx. Entre em contato com o Grupo EXFAK para conhecer a linha premium e condições comerciais.','/revendedores')});
function Reseller(){return <main><div className="site-width page-heading"><p className="eyebrow text-primary">CRESÇA COM A 5MAXX</p><h1 className="mt-5">Excelência na sua loja.<br/><span className="text-primary">Resultados na parceria.</span></h1></div><CommercialForm reseller/></main>}
