-- Näyttönimi erotetaan kirjautumisnimestä: kirjautumisnimi (name) pysyy, näyttönimi (display_name) on vapaasti vaihdettavissa.
alter table public.fairies add column if not exists display_name text;
