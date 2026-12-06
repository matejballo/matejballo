-- METRO VE ŠTATLU · žebříček Brna (matejballo.com/metro)
-- Spusť celé v Supabase → SQL Editor → New query → Run (jednou).
-- Hra je veřejná: kdokoliv smí žebříček číst, zapisovat jde jen přes funkci metro_submit,
-- která zkontroluje rozsahy, přepočítá body a brzdí záplavu zápisů.

create table if not exists public.metro_scores (
  id         bigint generated always as identity primary key,
  run_id     text not null unique check (run_id ~ '^[a-z0-9]{6,24}$'),
  name       text not null check (char_length(btrim(name)) between 1 and 40),
  total      int not null check (total between 0 and 1200),
  obs        smallint not null check (obs between 0 and 100),
  met        smallint not null check (met between 0 and 100),
  eff        smallint not null check (eff between 0 and 100),
  spo        smallint not null check (spo between 0 and 100),
  mes        smallint not null check (mes between 0 and 100),
  sites      smallint not null default 0 check (sites between 0 and 20),
  stations   smallint not null check (stations between 0 and 500),
  km         numeric(6,1) not null check (km between 0 and 2000),
  lines      smallint not null check (lines between 0 and 6),
  bulv       numeric(6,1) not null default 0 check (bulv between 0 and 500),
  created_at timestamptz not null default now()
);
create index if not exists metro_scores_total on public.metro_scores (total desc);

alter table public.metro_scores enable row level security;
drop policy if exists metro_scores_read on public.metro_scores;
create policy metro_scores_read on public.metro_scores for select to anon, authenticated using (true);
revoke insert, update, delete on public.metro_scores from anon, authenticated;

-- Zápis výsledku. Stejný běh (run_id) smí jen změnit jméno, body se nepřepisují.
create or replace function public.metro_submit(
  p_run text, p_name text, p_total int,
  p_obs int, p_met int, p_eff int, p_spo int, p_mes int,
  p_sites int, p_stations int, p_km numeric, p_lines int, p_bulv numeric
) returns void
language plpgsql security definer set search_path = public as $$
declare v_min int; v_calc int;
begin
  if (select count(*) from metro_scores where created_at > now() - interval '1 minute') >= 30 then
    raise exception 'Moc výsledků najednou, zkus to za chvíli.';
  end if;
  -- stejný vzorec jako ve hře (metro/game.js → metrics)
  v_min  := least(p_obs, p_met, p_eff, p_spo, p_mes);
  v_calc := round((0.22*p_obs + 0.22*p_met + 0.16*p_eff + 0.18*p_spo + 0.22*p_mes) * 10 * (0.8 + 0.2*v_min/100.0)) + p_sites*10;
  if abs(v_calc - p_total) > 2 then
    raise exception 'Body nesedí s kategoriemi.';
  end if;
  insert into metro_scores (run_id, name, total, obs, met, eff, spo, mes, sites, stations, km, lines, bulv)
  values (p_run, btrim(p_name), p_total, p_obs, p_met, p_eff, p_spo, p_mes, p_sites, p_stations, p_km, p_lines, p_bulv)
  on conflict (run_id) do update set name = excluded.name;
end $$;

revoke all on function public.metro_submit(text,text,int,int,int,int,int,int,int,int,numeric,int,numeric) from public;
grant execute on function public.metro_submit(text,text,int,int,int,int,int,int,int,int,numeric,int,numeric) to anon, authenticated;

-- Smazat nevhodné jméno: Table Editor → metro_scores → řádek smazat (nebo: delete from metro_scores where id = …;)
