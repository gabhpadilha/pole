-- Temporada 90: a 1ª lendária entra nos pacotes. Igual a lib/event-cars.ts.
insert into public.catalogo_cartas (id, raridade) values ('t90-gt-flecha', 'lendaria')
on conflict (id) do nothing;
