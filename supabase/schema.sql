-- =============================================================================
-- CARNET Art & Peinture — Schéma complet Supabase
-- (PostgreSQL + Admin / Super Admin + Approbation + RLS + Storage)
-- Copiez-collez ce script dans SQL Editor -> New Query -> Run sur Supabase.
-- =============================================================================

create extension if not exists "pgcrypto";

-- =============================================================================
-- 1. Table des profils Administrateurs & Super Administrateurs
-- =============================================================================
create table if not exists public.admin_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null default '',
  role text not null default 'admin' check (role in ('admin', 'super_admin')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'suspended')),
  email_verified boolean not null default false,
  approved_by uuid references auth.users(id) on delete set null,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_admin_profiles_status_role
  on public.admin_profiles (status, role);

-- =============================================================================
-- 2. Tables métier : catégories, produits (avec prix manuel), paramètres
-- =============================================================================
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text not null,
  price text not null default '',
  category_id uuid not null references public.categories(id) on delete restrict,
  images text[] not null default '{}',
  dimensions text not null,
  materials text not null,
  origin text not null default 'Madagascar',
  is_featured boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.products add column if not exists price text not null default '';
alter table public.products add column if not exists is_featured boolean not null default false;

create index if not exists idx_products_published_created
  on public.products (is_published, created_at desc);
create index if not exists idx_products_category
  on public.products (category_id);

create table if not exists public.store_settings (
  id text primary key default 'singleton',
  whatsapp_number text not null default '+261340000000',
  email text not null default 'contact@carnet-madagascar.com',
  bank_name text not null default 'BNI Madagascar / BOA Madagascar',
  bank_account text not null default '00005 00001 01234567890 42',
  bank_beneficiary text not null default 'CARNET ARTISANAT SARL',
  qr_code_path text not null default '/images/qr-banque-demo.svg',
  social_links jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- =============================================================================
-- 3. Fonctions utilitaires & Déclencheurs (updated_at + synchronisation Auth)
-- =============================================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_admin_profiles_updated_at on public.admin_profiles;
create trigger trg_admin_profiles_updated_at
  before update on public.admin_profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_categories_updated_at on public.categories;
create trigger trg_categories_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

drop trigger if exists trg_store_settings_updated_at on public.store_settings;
create trigger trg_store_settings_updated_at
  before update on public.store_settings
  for each row execute function public.set_updated_at();

-- Fonctions SECURITY DEFINER pour vérifier le rôle et l'approbation dans RLS
create or replace function public.is_approved_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.admin_profiles
    where id = auth.uid()
      and email_verified = true
      and status = 'approved'
      and role in ('admin', 'super_admin')
  );
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.admin_profiles
    where id = auth.uid()
      and email_verified = true
      and status = 'approved'
      and role = 'super_admin'
  );
$$;

-- Vérifie qu'un compte admin existe bien avant réinitialisation de mot de passe
create or replace function public.check_admin_email_exists(target_email text)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.admin_profiles
    where lower(email) = lower(trim(target_email))
      and email_verified = true
  );
$$;

grant execute on function public.check_admin_email_exists(text) to anon, authenticated;

-- Fonction utilitaire manuelle (optionnelle) pour promouvoir un email en Super Admin via SQL
create or replace function public.promote_to_super_admin(target_email text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.admin_profiles
  set role = 'super_admin',
      status = 'approved',
      email_verified = true,
      approved_at = now()
  where lower(email) = lower(trim(target_email));
end;
$$;

-- Synchronisation automatique entre `auth.users` et `public.admin_profiles` :
-- • À l'inscription : crée le profil en statut `pending` (en attente du Super Admin).
-- • À la validation du code OTP email (`email_confirmed_at` non null) :
--   - marque `email_verified = true`
--   - si AUCUN `super_admin` n'existe encore dans la table, promeut automatiquement ce
--     tout premier compte vérifié en `super_admin` (`approved`). Tous les comptes suivants
--     restent strictement en statut `pending` jusqu'à validation par le Super Admin !
create or replace function public.handle_auth_user_sync()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_full_name text;
  v_is_verified boolean;
  v_has_super_admin boolean;
begin
  v_full_name := coalesce(new.raw_user_meta_data->>'full_name', '');
  v_is_verified := (new.email_confirmed_at is not null);

  select exists (
    select 1 from public.admin_profiles where role = 'super_admin' and status = 'approved'
  ) into v_has_super_admin;

  insert into public.admin_profiles (
    id,
    email,
    full_name,
    role,
    status,
    email_verified,
    approved_at
  )
  values (
    new.id,
    lower(new.email),
    v_full_name,
    case when (v_is_verified and not v_has_super_admin) then 'super_admin' else 'admin' end,
    case when (v_is_verified and not v_has_super_admin) then 'approved' else 'pending' end,
    v_is_verified,
    case when (v_is_verified and not v_has_super_admin) then now() else null end
  )
  on conflict (id) do update
  set email = lower(excluded.email),
      full_name = case
        when excluded.full_name <> '' then excluded.full_name
        else public.admin_profiles.full_name
      end,
      email_verified = (public.admin_profiles.email_verified or v_is_verified),
      role = case
        when (v_is_verified and not v_has_super_admin and public.admin_profiles.role <> 'super_admin')
          then 'super_admin'
        else public.admin_profiles.role
      end,
      status = case
        when (v_is_verified and not v_has_super_admin and public.admin_profiles.status = 'pending')
          then 'approved'
        else public.admin_profiles.status
      end,
      approved_at = case
        when (v_is_verified and not v_has_super_admin and public.admin_profiles.approved_at is null)
          then now()
        else public.admin_profiles.approved_at
      end;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_or_updated on auth.users;
create trigger on_auth_user_created_or_updated
  after insert or update on auth.users
  for each row execute function public.handle_auth_user_sync();

-- Rattrapage des utilisateurs `auth.users` éventuellement déjà créés avant l'exécution du script
insert into public.admin_profiles (id, email, full_name, role, status, email_verified, approved_at)
select
  u.id,
  lower(u.email),
  coalesce(u.raw_user_meta_data->>'full_name', 'Propriétaire CARNET'),
  case when row_number() over (order by u.created_at asc) = 1 then 'super_admin' else 'admin' end,
  case when row_number() over (order by u.created_at asc) = 1 then 'approved' else 'pending' end,
  (u.email_confirmed_at is not null),
  case when row_number() over (order by u.created_at asc) = 1 then now() else null end
from auth.users u
where u.email is not null
on conflict (id) do nothing;

-- =============================================================================
-- 4. Sécurité Row Level Security (RLS)
-- Seuls les administrateurs APPROUVÉS (`public.is_approved_admin()`) peuvent
-- gérer le catalogue/paramètres, et seul le SUPER ADMIN (`public.is_super_admin()`)
-- peut approuver, refuser, suspendre ou promouvoir des comptes admin.
-- =============================================================================

alter table public.admin_profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.store_settings enable row level security;

-- Politiques Admin Profiles
drop policy if exists "Lecture de son propre profil admin" on public.admin_profiles;
create policy "Lecture de son propre profil admin"
  on public.admin_profiles for select
  to authenticated
  using (id = auth.uid() or public.is_super_admin());

drop policy if exists "Gestion complète des profils par Super Admin" on public.admin_profiles;
create policy "Gestion complète des profils par Super Admin"
  on public.admin_profiles for update
  to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

drop policy if exists "Suppression des profils par Super Admin" on public.admin_profiles;
create policy "Suppression des profils par Super Admin"
  on public.admin_profiles for delete
  to authenticated
  using (public.is_super_admin());

-- Politiques Categories
drop policy if exists "Lecture publique des catégories" on public.categories;
create policy "Lecture publique des catégories"
  on public.categories for select
  using (true);

drop policy if exists "Gestion admin des catégories" on public.categories;
create policy "Gestion admin des catégories"
  on public.categories for all
  to authenticated
  using (public.is_approved_admin())
  with check (public.is_approved_admin());

-- Politiques Products
drop policy if exists "Lecture publique des produits publiés" on public.products;
create policy "Lecture publique des produits publiés"
  on public.products for select
  using (is_published = true or public.is_approved_admin());

drop policy if exists "Gestion admin complète des produits" on public.products;
create policy "Gestion admin complète des produits"
  on public.products for all
  to authenticated
  using (public.is_approved_admin())
  with check (public.is_approved_admin());

-- Politiques StoreSettings
drop policy if exists "Lecture publique des paramètres" on public.store_settings;
create policy "Lecture publique des paramètres"
  on public.store_settings for select
  using (true);

drop policy if exists "Mise à jour admin des paramètres" on public.store_settings;
create policy "Mise à jour admin des paramètres"
  on public.store_settings for all
  to authenticated
  using (public.is_approved_admin())
  with check (public.is_approved_admin());

-- =============================================================================
-- 5. Buckets Supabase Storage (product-images & qrcodes) réservés aux admins approuvés
-- =============================================================================

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('qrcodes', 'qrcodes', true)
on conflict (id) do nothing;

drop policy if exists "Accès public lecture images produits" on storage.objects;
create policy "Accès public lecture images produits"
  on storage.objects for select
  using (bucket_id in ('product-images', 'qrcodes'));

drop policy if exists "Upload admin images produits et QR" on storage.objects;
create policy "Upload admin images produits et QR"
  on storage.objects for insert
  to authenticated
  with check (bucket_id in ('product-images', 'qrcodes') and public.is_approved_admin());

drop policy if exists "Modification admin images produits et QR" on storage.objects;
create policy "Modification admin images produits et QR"
  on storage.objects for update
  to authenticated
  using (bucket_id in ('product-images', 'qrcodes') and public.is_approved_admin());

drop policy if exists "Suppression admin images produits et QR" on storage.objects;
create policy "Suppression admin images produits et QR"
  on storage.objects for delete
  to authenticated
  using (bucket_id in ('product-images', 'qrcodes') and public.is_approved_admin());

-- =============================================================================
-- 6. Données initiales (Catégories Tableaux & Pots + Paramètres + Exemples)
-- =============================================================================

insert into public.categories (name, slug, description)
values
  (
    'Tableaux',
    'tableaux',
    'Œuvres murales façonnées à la main mêlant pigments minéraux des Hautes Terres, fibres de raphia tressées et bois précieux.'
  ),
  (
    'Pots',
    'pots',
    'Pièces sculpturales en terre cuite fumée et céramique brute, tournées et gravées selon les gestes ancestraux malgaches.'
  )
on conflict (slug) do nothing;

insert into public.store_settings (
  id,
  whatsapp_number,
  email,
  bank_name,
  bank_account,
  bank_beneficiary,
  qr_code_path,
  social_links
)
values (
  'singleton',
  '+261340000000',
  'contact@carnet-madagascar.com',
  'BNI Madagascar / BOA Madagascar',
  '00005 00001 01234567890 42',
  'CARNET ARTISANAT SARL',
  '/images/qr-banque-demo.svg',
  '{"instagram": "https://instagram.com/carnet.madagascar", "facebook": "https://facebook.com/carnet.madagascar", "pinterest": "https://pinterest.com/carnetmadagascar"}'::jsonb
)
on conflict (id) do nothing;

insert into public.products (
  name,
  slug,
  description,
  price,
  category_id,
  images,
  dimensions,
  materials,
  origin,
  is_featured,
  is_published
)
values
  (
    'Tableau Relief « Terres d''Imerina »',
    'tableau-relief-terres-imerina',
    'Composition murale contemporaine réalisée à la main dans nos ateliers partenaires d''Antananarivo. Ce tableau marie des enduits d''argile ocre et terracotta extraits des collines de l''Imerina à un tressage subtil de raphia naturel.',
    '480 000 Ar',
    (select id from public.categories where slug = 'tableaux' limit 1),
    array['/images/produit-tableau-1.jpg', '/images/produit-tableau-2.jpg'],
    '90 × 120 × 4 cm',
    'Pigments minéraux naturels, raphia tressé main, toile de coton épais, cadre en bois massif',
    'Hautes Terres — Antananarivo, Madagascar',
    true,
    true
  ),
  (
    'Tableau Tissé « Horizon Indigo & Raphia »',
    'tableau-tisse-horizon-indigo-raphia',
    'Dialogue de textures entre le raphia brut des côtes orientales et une teinture végétale profonde aux nuances charbon et indigo sauvage.',
    '420 000 Ar',
    (select id from public.categories where slug = 'tableaux' limit 1),
    array['/images/produit-tableau-2.jpg', '/images/produit-tableau-1.jpg'],
    '80 × 110 × 4 cm',
    'Fibres de raphia sélectionnées, pigments végétaux, châssis et cadre bois',
    'Région Atsinanana & Antananarivo, Madagascar',
    true,
    true
  ),
  (
    'Pot Sculptural « Ambohimanga »',
    'pot-sculptural-ambohimanga',
    'Grand pot décoratif façonné à la main sans tour mécanique, poli au galet de rivière puis fumé selon la tradition céramique des Hautes Terres.',
    '260 000 Ar',
    (select id from public.categories where slug = 'pots' limit 1),
    array['/images/produit-pot-1.jpg', '/images/produit-pot-2.jpg'],
    'Hauteur 42 cm × Diamètre 28 cm',
    'Terre cuite fumée, engobe d''argile naturelle polie au galet',
    'Ambohimanga — Analamanga, Madagascar',
    true,
    true
  ),
  (
    'Duo d''Amphores « Sable du Sud »',
    'duo-amphores-sable-du-sud',
    'Ensemble harmonieux de deux amphores décoratives aux galbes organiques et à la finition mate veloutée rappelant les dunes dorées du Grand Sud malgache.',
    '340 000 Ar',
    (select id from public.categories where slug = 'pots' limit 1),
    array['/images/produit-pot-2.jpg', '/images/produit-pot-1.jpg'],
    'Grande : H 48 × Ø 24 cm — Moyenne : H 34 × Ø 20 cm',
    'Argile grès chamottée, patine minérale sable et ocre',
    'Fianarantsoa, Madagascar',
    true,
    true
  )
on conflict (slug) do nothing;

-- =============================================================================
-- 7. NOUVEAUTÉS : produit « vendu », journal d'activité, historique des transactions
--    (script idempotent : peut être relancé sur une base existante)
-- =============================================================================

alter table public.products add column if not exists is_sold boolean not null default false;
alter table public.products add column if not exists sold_at timestamptz;

-- Journal d'activité : qui a ajouté / modifié / supprimé / vendu, comptes, connexions...
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  actor_id uuid references auth.users(id) on delete set null,
  actor_email text not null default '',
  actor_name text not null default '',
  action text not null,
  entity_type text not null default '',
  entity_id text not null default '',
  entity_label text not null default '',
  details text not null default ''
);
create index if not exists idx_activity_logs_created on public.activity_logs (created_at desc);

-- Historique des transactions (ventes et annulations de vente)
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  type text not null default 'sale' check (type in ('sale', 'sale_cancelled')),
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  price_label text not null default '',
  amount numeric,
  actor_id uuid references auth.users(id) on delete set null,
  actor_email text not null default '',
  actor_name text not null default ''
);
create index if not exists idx_transactions_created on public.transactions (created_at desc);

alter table public.activity_logs enable row level security;
alter table public.transactions enable row level security;

-- Lecture réservée au Super Admin ; aucune modification / suppression possible (journal fiable)
drop policy if exists "Lecture du journal par Super Admin" on public.activity_logs;
create policy "Lecture du journal par Super Admin"
  on public.activity_logs for select
  to authenticated
  using (public.is_super_admin());

-- Écriture : admins approuvés (et demande de compte par l'utilisateur lui-même), toujours à son propre nom
drop policy if exists "Ecriture du journal" on public.activity_logs;
create policy "Ecriture du journal"
  on public.activity_logs for insert
  to authenticated
  with check (
    actor_id = auth.uid()
    and (public.is_approved_admin() or action = 'account_registered')
  );

drop policy if exists "Lecture des transactions par Super Admin" on public.transactions;
create policy "Lecture des transactions par Super Admin"
  on public.transactions for select
  to authenticated
  using (public.is_super_admin());

drop policy if exists "Ecriture des transactions par admins" on public.transactions;
create policy "Ecriture des transactions par admins"
  on public.transactions for insert
  to authenticated
  with check (actor_id = auth.uid() and public.is_approved_admin());

-- =============================================================================
-- 8. Prix en EUROS : conversion des anciens prix en Ariary (« 480 000 Ar » -> « 96 € », 1 € ≈ 5 000 Ar)
-- =============================================================================
update public.products
set price = round(regexp_replace(price, '[^0-9]', '', 'g')::numeric / 5000)::text || ' €'
where price ~* '(^|[^a-z])ar([^a-z]|$)'
  and regexp_replace(price, '[^0-9]', '', 'g') <> '';

update public.products set price = '96 €' where slug = 'tableau-relief-terres-imerina' and price !~ '€';

-- =============================================================================
-- 9. Description du site (modifiable uniquement par le Super Admin)
-- =============================================================================
alter table public.store_settings add column if not exists site_tagline text not null default 'L''art de Madagascar, chez vous.';
alter table public.store_settings add column if not exists site_description text not null default 'CARNET réunit des tableaux décoratifs et des pots sculpturaux façonnés à la main par les artisans de la Grande Île. Des matières naturelles, une élégance minérale et des pièces singulières pensées pour sublimer les intérieurs d''ici et d''ailleurs.';

create or replace function public.protect_site_content()
returns trigger
language plpgsql
as $$
begin
  if (new.site_tagline is distinct from old.site_tagline
      or new.site_description is distinct from old.site_description)
     and not public.is_super_admin() then
    raise exception 'Seul le Super Administrateur peut modifier la description du site.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_site_content on public.store_settings;
create trigger trg_protect_site_content
  before update on public.store_settings
  for each row execute function public.protect_site_content();
