begin;
create function lens.check_retail() returns trigger language plpgsql set search_path='' as $$
declare s jsonb:=new.data;
begin
 if exists(select from jsonb_array_elements(s->'serials') r where
   coalesce(r->>'status','') not in ('Disponible','Pendiente','Vendido','En tránsito','Dañada','En servicio')
   or (coalesce(trim(r->>'code'),'')='' and r->>'status'<>'Pendiente'))
 or exists(select from jsonb_array_elements(s->'serials') r where length(trim(r->>'code'))>0 group by upper(trim(r->>'code')) having count(*)>1)
 then raise exception 'Invalid or duplicate serial'; end if;
 if exists(
 with physical as (
 select p->>'sku' sku,b.key wh,b.value::int balance from jsonb_array_elements(s->'products') p
 cross join lateral jsonb_each_text(p->'stock') b where p->'extra'->>'Serie'='Sí'),
 tagged as (
 select r->>'sku' sku,r->>'wh' wh,count(*) units from jsonb_array_elements(s->'serials') r
 where r->>'status' not in ('Vendido','En tránsito') and not(r->>'status'='En servicio' and coalesce(r->>'beforeService','')='Vendido')
 group by 1,2)
 select from physical full join tagged using(sku,wh) where coalesce(balance,0)<>coalesce(units,0)
 ) then raise exception 'Unbalanced serial inventory'; end if;
 if exists(select from jsonb_array_elements(s->'transfers') t where
 coalesce(t->>'status','') not in ('Borrador','Solicitada','Aprobada','En tránsito','Recibida','Cancelada')
 or t->>'from'=t->>'to' or coalesce((t->>'n')::integer,0)<1) then raise exception 'Invalid transfer';end if;
 return new;
end $$;
create trigger validate_retail before insert or update on public.lens_spaces for each row execute function lens.check_retail();
create view lens.serial_numbers with(security_invoker=true) as select owner,r.value serial from public.lens_spaces cross join lateral jsonb_array_elements(data->'serials') r;
create view lens.transfers with(security_invoker=true) as select owner,r.value transfer from public.lens_spaces cross join lateral jsonb_array_elements(data->'transfers') r;
grant select on lens.serial_numbers,lens.transfers to authenticated;
commit;
