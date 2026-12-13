-- ADD : départements (ADN, Chantre, Portier…) – à exécuter APRÈS schema.sql et 02_roles.sql, une seule fois (sans danger si déjà exécuté)
-- Un membre peut appartenir à un département. Mêmes droits que les cellules : saisie pour tous, suppression pour les responsables.
create table if not exists departements(
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  responsable text,
  created_at timestamptz default now());
alter table departements add column if not exists responsable text;
create unique index if not exists departements_nom_idx on departements (lower(nom));
alter table membres add column if not exists departement_id uuid references departements(id) on delete set null;

alter table departements enable row level security;
drop policy if exists "lire_departements" on departements;
drop policy if exists "ajouter_departements" on departements;
drop policy if exists "modifier_departements" on departements;
drop policy if exists "supprimer_departements" on departements;
create policy "lire_departements" on departements for select to authenticated using (is_active());
create policy "ajouter_departements" on departements for insert to authenticated with check (is_active());
create policy "modifier_departements" on departements for update to authenticated using (is_active()) with check (is_active());
create policy "supprimer_departements" on departements for delete to authenticated using (is_resp());

insert into departements(nom) values
  ('ADN'), ('Chantre'), ('Portier (service d''accueil)'), ('Évangélisation'), ('Gestion de culte'), ('Caissier(e)'), ('Cellule d''appel')
on conflict do nothing;
