create type public.app_role as enum ('admin', 'user');
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;

create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = auth.uid());

-- First account created becomes administrator
create or replace function public.assign_first_admin()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  end if;
  return new;
end $$;
create trigger on_auth_user_created_first_admin after insert on auth.users
for each row execute function public.assign_first_admin();

create table public.products (
  id text primary key,
  name text not null,
  category text not null,
  category_label text not null default '',
  tagline text not null default '',
  hardness text not null default '',
  material text not null default '',
  buffer_type text not null default '',
  surfaces text[] not null default '{}',
  description text not null default '',
  features text[] not null default '{}',
  image_url text,
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.products to anon;
grant select, insert, update, delete on public.products to authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;
create policy "Public reads active products" on public.products for select to anon, authenticated using (active or public.has_role(auth.uid(), 'admin'));
create policy "Admins insert products" on public.products for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins update products" on public.products for update to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins delete products" on public.products for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

insert into public.products (id,name,category,category_label,tagline,hardness,material,buffer_type,surfaces,description,features,sort_order) values
('maxx-gold-teflon','Espátula 5maxx Teflon Pro Gold','envelopamento-automotivo','Envelopamento Automotivo','Deslizamento puro e termorresistência máxima para vinis delicados e PPF','100 (Teflon Puro)','PTFE Puro Virgem (Teflon Técnico)','Borda chanfrada antifricção auto-lubrificante',array['Pintura automotiva sensível','Filmes PPF (Paint Protection Film)','Vinil Cast ultra-brilhante','Envelopamento automotivo seco'],'Desenvolvida para o envelopador que não aceita microrriscos. A matriz de Teflon 5maxx possui coeficiente de atrito ultrabaixo, permitindo fluidez extrema sem necessidade de feltro em superfícies sensíveis.',array['Resistência térmica contínua de até 260°C sem deformação','Geometria chanfrada 35° para conformação perfeita em vincos e reentrâncias','Material 100% atóxico com acabamento polido industrial','Compatível com refis de feltro de microfibra se desejado'],0),
('maxx-hybrid-flex-felt','Espátula MaxxFlex Velvet Buffer 85A','comunicacao-visual','Comunicação Visual','O equilíbrio supremo entre firmeza de pressão e suavidade superficial','85A (Média)','Polímero Técnico Elastômero Shore 85A','Feltro Velvet Microbuff dupla camada pré-instalado',array['Acrílico','Painéis ACM','Vidro temperado','Lonas tensionadas','Vinil calandrado'],'A ferramenta coringa da oficina de comunicação visual. Combina a rigidez estrutural necessária para expulsão de bolhas de ar com o feltro aveludado que protege a impressão digital de desbotamento por atrito.',array['Alma estrutural reforçada para menor fadiga muscular nas mãos','Feltro microfibra de alta densidade resistente a solventes e água','Extremidades com cantos com raio de curvatura anti-corte','Empunhadura anatômica com ranhuras anti-derrapantes'],1),
('maxx-wing-architectural','Espátula 5maxx Wing Contour 92A','arquitetura','Arquitetura & Decoração','Asas de raio contínuo para cantos vivos, rodapés e revestimento de móveis','92A (Semi-Rígida)','Termoplástico de Engenharia de Alto Impacto','Aresta biselada dupla face com encaixe para fita protetora',array['MDF melamínico','Paredes preparadas com massa/selador','Bancadas e mármores','Portas e batentes'],'Projetada especificamente para o segmento de envelopamento arquitetônico e decoração de interiores. As abas laterais projetadas (Wing) penetram juntas de dilatação e frisos sem esmagar o vinil.',array['Design em formato de asa que amplia a área de contato em cantos côncavos','Dureza semi-rígida que garante pressão firme em adesivos de alta aderência (Hi-Tack)','Arestas retificadas com precisão nanométrica','Resistência química a álcool isopropílico e primers de adesão'],2),
('maxx-precision-cutter-30','Estilete de Precisão 5maxx PrecisionCut 30°','corte-acessorios','Ferramentas de Corte','Corpo usinado em alumínio aeroespacial com trava auto-lock milimétrica','98A (Rígida)','Alumínio Anodizado com Trilho de Aço Inox Cirúrgico','Lâmina de Aço Carbono SK2 Black 30 graus',array['Corte de liner e vinil','Acabamento rente à borracha','Recortes vazados finos'],'Uma extensão exata da mão do instalador. O estilete 5maxx 30° elimina folgas na lâmina, garantindo cortes retilíneos ou curvilíneos com zero hesitação e máxima segurança.',array['Trava metálica com suporte de pressão de até 12kg sem recuo','Acompanha lâminas de precisão 30° temperadas com fio duplo de corte','Clip traseiro que funciona como quebrador de lâmina seguro','Equilíbrio de peso balanceado no centro geométrico'],3),
('maxx-magnet-grip-pair','Fixadores Magnéticos 5maxx MagnetGrip Neodímio','corte-acessorios','Acessórios Profissionais','Poder magnético N52 com base protetora anti-marcação emborrachada','85A (Média)','Imã Neodímio N52 + Carcaça em Polímero com Haste Alta','Sapata de silicone especial antiaderente e anti-arranhão',array['Lataria automotiva','Painéis metálicos','Portões e estruturas de ferro'],'O parceiro indispensável para o instalador solitário. Segura painéis gigantescos de vinil na lataria de veículos com precisão milimétrica enquanto você posiciona e remove o liner.',array['Força de atração de até 15kg por unidade','Sapata em silicone com tecnologia que impede a transferência de pó de ferro','Cabo vertical estendido de 65mm para fácil remoção e reposicionamento','Fornecido em pares com estojo rígido protetor'],4),
('maxx-tri-edge-soft-72a','Espátula Corner & Gap 5maxx Tri-Edge 72A','envelopamento-automotivo','Envelopamento Automotivo','Flexibilidade cirúrgica para canaletas, faróis e frestas ultra-estreitas','72A (Macia)','Poliuretano Técnico Flexível Shore 72A','Arestas afiadas ultrafinas sem rebarbas',array['Borrachas de vedação','Vãos de lanternas','Sensores de estacionamento','Emblemas cromados'],'Quando as espátulas convencionais são grossas demais, a Tri-Edge 5maxx entra em ação. Possui três pontas com ângulos diferentes para tucking (embutimento de vinil) em borrachas e frisos.',array['Ponta pontiaguda de 45° para alcançar cantos inferiores de lanternas','Ponta reta chanfrada para empurrar vinil sob borrachas de janelas','Ponta convexa para contornos de sensores e câmeras 360°','Flexível o bastante para dobrar sem rachar ou perder memória elástica'],5);