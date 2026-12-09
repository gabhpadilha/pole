-- Temporada 90: a 3ª lendária entra nos pacotes. Igual a lib/event-cars.ts.
-- Aplicar só depois do deploy de produção com as artes do GT Marinho estar pronto.
insert into public.catalogo_cartas (id, raridade) values ('t90-gt-marinho', 'lendaria')
on conflict (id) do nothing;
