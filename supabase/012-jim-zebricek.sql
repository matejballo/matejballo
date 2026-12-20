-- JIM JEDE DOMŮ · žebříček (matejballo.com/jim)
-- Spusť celé v Supabase → SQL Editor → New query → Run (jednou).
-- Hra je veřejná: kdokoliv smí žebříček číst, zapisovat jde jen přes funkci jim_submit,
-- která zkontroluje rozsahy, ověří, že body sedí s pivy a časem, a brzdí záplavu zápisů.

create table if not exists public.jim_scores (
  id         bigint generated always as identity primary key,
  run_id     text not null unique check (run_id ~ '^[a-z0-9]{6,24}$'),
  name       text not null check (char_length(btrim(name)) between 1 and 16),
  score      int not null check (score between 0 and 100000),
  title      text not null default '' check (char_length(title) <= 40),
  beers      smallint not null check (beers between 0 and 300),
  secs       int not null check (secs between 0 and 7200),
  lives      smallint not null check (lives between 0 and 5),
  home       boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists jim_scores_score on public.jim_scores (score desc);

alter table public.jim_scores enable row level security;
drop policy if exists jim_scores_read on public.jim_scores;
create policy jim_scores_read on public.jim_scores for select to anon, authenticated using (true);
revoke insert, update, delete on public.jim_scores from anon, authenticated;

-- Zápis výsledku. Stejná jízda (run_id) smí jen změnit jméno, body se nepřepisují.
-- Body ve hře (jim/index.html): 100 za každé vypité pivo, +1000 za domov,
-- +max 1000 za klid Nely (nebo 10/s po výbuchu), +200 za každý zbylý život.
create or replace function public.jim_submit(
  p_run text, p_name text, p_score int, p_title text,
  p_beers int, p_secs int, p_lives int, p_home boolean
) returns void
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from jim_scores where created_at > now() - interval '1 minute') >= 30 then
    raise exception 'Moc výsledků najednou, zkus to za chvíli.';
  end if;
  if p_score > 100*p_beers + 200*p_lives
              + case when p_home then 1000 + greatest(1000, 10*p_secs) else 0 end then
    raise exception 'Body nesedí s pivy a časem.';
  end if;
  insert into jim_scores (run_id, name, score, title, beers, secs, lives, home)
  values (p_run, btrim(p_name), p_score, left(coalesce(p_title,''), 40), p_beers, p_secs, p_lives, p_home)
  on conflict (run_id) do update set name = excluded.name;
end $$;

revoke all on function public.jim_submit(text,text,int,text,int,int,int,boolean) from public;
grant execute on function public.jim_submit(text,text,int,text,int,int,int,boolean) to anon, authenticated;

-- Smazat nevhodné jméno: Table Editor → jim_scores → řádek smazat (nebo: delete from jim_scores where id = …;)
