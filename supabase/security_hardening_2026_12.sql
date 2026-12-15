-- ── Datenbank-Härtung (13.12.2026, Sicherheitsprüfung) ───────────────────────
-- Ergebnis der Prüfung vom 13.12.2026: Alle 16 Tabellen in public haben den
-- Zeilenschutz (RLS) an, keine Regel erlaubt Schreiben für jedermann, die
-- Ablage recipe-media lässt nur den eigenen Ordner beschreiben. Was fehlte,
-- ist die zweite Verteidigungslinie: Die Rollen anon (Besucher) und
-- authenticated (angemeldet) tragen aus der Supabase-Vorlage auf jeder Tabelle
-- ALLE Rechte (auch INSERT/UPDATE/DELETE/TRUNCATE/REFERENCES/TRIGGER). Der
-- Zeilenschutz hält sie zwar zurück, aber:
--   * TRUNCATE kennt keinen Zeilenschutz. Über die REST-Schnittstelle ist es
--     nicht erreichbar, über eine künftige Funktion aber schon.
--   * Besucher (anon) schreiben in Culinse nirgends direkt: Newsletter,
--     Besuchszähler und Übersetzungs-Cache schreibt der Server mit service_role,
--     alles andere setzt ein Konto voraus (geprüft am 13.12.2026 in allen
--     Browser-Komponenten). Ein Schreibrecht, das niemand braucht, fällt weg.
--     Fällt der Zeilenschutz einer Tabelle einmal aus (vergessene Regel bei
--     einer neuen Tabelle, versehentliches DISABLE), schreibt anon trotzdem nichts.
--   * Künftige Tabellen, die als Rolle postgres (SQL-Editor, Migrationen)
--     entstehen, bekommen anon-Schreibrechte gar nicht mehr erst.
--
-- Einspielen auf dem Server, vom Mac aus im Projektordner:
--   ssh culinse 'docker exec -i supabase-db bash -c '"'"'PGPASSWORD="$POSTGRES_PASSWORD" psql -U postgres -h 127.0.0.1 -d postgres -v ON_ERROR_STOP=1 --single-transaction -f -'"'"'' < supabase/security_hardening_2026_12.sql
-- Läuft in einem Stück oder gar nicht und darf wiederholt werden.
--
-- Rückweg (nur falls etwas Unerwartetes nicht mehr geht):
--   grant insert, update, delete on all tables in schema public to anon;
--   grant usage, select, update on all sequences in schema public to anon;

-- ── 1) Besucher (anon): nur noch lesen ──────────────────────────────────────
revoke insert, update, delete, truncate, references, trigger on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;

-- ── 2) Angemeldete (authenticated): kein TRUNCATE, keine Fremdschlüssel
--       auf fremde Tabellen, keine Trigger ───────────────────────────────────
revoke truncate, references, trigger on all tables in schema public from authenticated;

-- ── 3) Künftige Tabellen und Sequenzen (angelegt als postgres) ──────────────
alter default privileges for role postgres in schema public
  revoke insert, update, delete, truncate, references, trigger on tables from anon;
alter default privileges for role postgres in schema public
  revoke all on sequences from anon;
alter default privileges for role postgres in schema public
  revoke truncate, references, trigger on tables from authenticated;

-- ── Bericht ──────────────────────────────────────────────────────────────────
select 'Bericht 1: Rechte von anon und authenticated je Tabelle (anon darf nur SELECT haben)' as abschnitt;
select table_name as tabelle, grantee as rolle, string_agg(privilege_type, ',' order by privilege_type) as rechte
from information_schema.role_table_grants
where table_schema = 'public' and grantee in ('anon', 'authenticated')
group by 1, 2
order by 1, 2;

select 'Bericht 2: Tabellen ohne Zeilenschutz (muss leer sein)' as abschnitt;
select schemaname, tablename from pg_tables
where schemaname in ('public', 'storage') and not rowsecurity;

select 'Bericht 3: Tabellen mit Zeilenschutz, aber ohne Regel (nur für den Server lesbar)' as abschnitt;
select c.relname as tabelle
from pg_class c
where c.relnamespace = 'public'::regnamespace and c.relkind = 'r' and c.relrowsecurity
  and not exists (select 1 from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname)
order by 1;
