-- Temporada 90: as 3 épicas entram nos pacotes. Igual a lib/event-cars.ts.
insert into public.catalogo_cartas (id, raridade) values
  ('t90-stock-90', 'epica'), ('t90-preto-e-ouro', 'epica'), ('t90-turismo-verde', 'epica')
on conflict (id) do nothing;
