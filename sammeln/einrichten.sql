-- Einmal im SQL Editor von Supabase ausführen. Vorher unten das eigene Sammelwort eintragen (mindestens 8 Zeichen).
-- Das Wort wird nur verschlüsselt gespeichert. Zum Ändern einfach alles mit neuem Wort noch einmal ausführen.
create extension if not exists pgcrypto with schema extensions;
create schema if not exists sammeln; -- von außen nicht erreichbar
create table if not exists sammeln.wort (eins boolean primary key default true check (eins), hash text not null);

do $$
declare w text := 'HIER-DEIN-SAMMELWORT';
begin
  if w = 'HIER-DEIN-' || 'SAMMELWORT' or length(trim(w)) < 8 then
    raise exception 'Bitte zuerst ein eigenes Sammelwort mit mindestens 8 Zeichen eintragen.';
  end if;
  insert into sammeln.wort (hash) values (extensions.crypt(lower(trim(w)), extensions.gen_salt('bf', 8)))
    on conflict (eins) do update set hash = excluded.hash;
end $$;

create table if not exists public.aufnahmen (
  id uuid primary key default gen_random_uuid(),
  geraet text not null, rid text not null,
  erstellt timestamptz not null default now(), zuletzt timestamptz not null default now(),
  daten jsonb not null,
  unique (geraet, rid)
);
alter table public.aufnahmen enable row level security; -- ohne Regel darf von außen niemand lesen oder ändern
revoke all on public.aufnahmen from anon, authenticated;

create or replace function sammeln.stimmt(w text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from sammeln.wort where hash = extensions.crypt(lower(trim(left(w, 80))), hash));
$$;

-- Die App fragt beim Eintippen, ob das Wort stimmt
create or replace function public.sammelwort_pruefen(wort text) returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(sammeln.stimmt(wort), false);
$$;

-- Eine Aufnahme anmelden oder korrigieren. Zurück kommt die Nummer für das Bild und ob es schon da ist.
create or replace function public.aufnahme_melden(wort text, geraet text, rid text, daten jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare nr uuid;
begin
  if not coalesce(sammeln.stimmt(wort), false) then return jsonb_build_object('fehler', 'wort'); end if;
  if geraet !~ '^[a-z0-9]{6,40}$' or rid !~ '^[A-Za-z0-9-]{1,40}$' or jsonb_typeof(daten) <> 'object' or length(daten::text) > 6000 then
    return jsonb_build_object('fehler', 'daten');
  end if;
  insert into public.aufnahmen as a (geraet, rid, daten) values ($2, $3, $4)
    on conflict on constraint aufnahmen_geraet_rid_key do update set daten = excluded.daten, zuletzt = now()
    returning a.id into nr;
  return jsonb_build_object('id', nr, 'bild', exists (select 1 from storage.objects o where o.bucket_id = 'bilder' and o.name = nr || '.jpg'));
end $$;

-- Ein Bild darf nur hochgeladen werden, wenn es in den letzten 10 Minuten angemeldet wurde
create or replace function public.bild_erlaubt(name text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.aufnahmen a where a.id || '.jpg' = $1 and a.zuletzt > now() - interval '10 minutes');
$$;

revoke all on function sammeln.stimmt(text), public.sammelwort_pruefen(text), public.aufnahme_melden(text, text, text, jsonb), public.bild_erlaubt(text) from public;
grant execute on function public.sammelwort_pruefen(text), public.aufnahme_melden(text, text, text, jsonb), public.bild_erlaubt(text) to anon;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('bilder', 'bilder', false, 3000000, array['image/jpeg'])
  on conflict (id) do update set public = false, file_size_limit = 3000000, allowed_mime_types = array['image/jpeg'];
drop policy if exists "Angemeldete Bilder hochladen" on storage.objects;
create policy "Angemeldete Bilder hochladen" on storage.objects for insert to anon with check (bucket_id = 'bilder' and public.bild_erlaubt(name));
