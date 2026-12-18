begin;
create schema lens;
grant usage on schema lens to authenticated;
create table public.lens_spaces(owner uuid primary key references auth.users on delete cascade, data jsonb not null, updated_at timestamptz not null default now(),check(jsonb_typeof(data)='object' and (data->>'rev')::bigint>0));
alter table public.lens_spaces enable row level security;
revoke all on public.lens_spaces from public,authenticated,anon;
grant select on public.lens_spaces to authenticated;
create policy own_space on public.lens_spaces for select to authenticated using(owner=auth.uid());
create table lens.profiles(id uuid primary key references auth.users on delete cascade, created_at timestamptz default now());
create table lens.businesses(id uuid primary key references public.lens_spaces on delete cascade,name text not null check(length(trim(name)) between 1 and 150));
create table lens.roles(name text primary key);
insert into lens.roles values ('owner'),('viewer');
create table lens.business_members(business_id uuid references lens.businesses on delete cascade,profile_id uuid references lens.profiles on delete cascade,role text references lens.roles,primary key(business_id,profile_id));
create table lens.records(business_id uuid references lens.businesses on delete cascade,kind text not null,seq bigint not null,body jsonb not null,updated_at timestamptz default now(),primary key(business_id,kind,seq));
create index lens_lookup on lens.records(business_id,kind,(body->>'date'));
create unique index lens_invoice on lens.records(business_id,lower(body->>'party'),lower(body->>'number')) where kind='docs' and body->>'type'='Compra';
create unique index lens_hash on lens.records(business_id,(body->>'hash')) where kind='docs' and length(body->>'hash')>0;
create unique index lens_document on lens.records(business_id,(body->>'id')) where kind='docs';
create unique index lens_sku on lens.records(business_id,lower(body->>'sku')) where kind='products';
alter table lens.profiles enable row level security;
create policy own on lens.profiles for select to authenticated using (id=auth.uid());
grant select on lens.profiles to authenticated;
alter table lens.businesses enable row level security;
create policy own on lens.businesses for select to authenticated using (id=auth.uid());
grant select on lens.businesses to authenticated;
alter table lens.business_members enable row level security;
create policy own on lens.business_members for select to authenticated using (business_id=auth.uid());
grant select on lens.business_members to authenticated;
alter table lens.records enable row level security;
create policy own on lens.records for select to authenticated using (business_id=auth.uid());
grant select on lens.records to authenticated;
grant select on lens.roles to authenticated;
create view lens.products with(security_invoker=true) as select * from lens.records where kind='products';
create view lens.categories with(security_invoker=true) as select * from lens.records where kind='categories';
create view lens.warehouses with(security_invoker=true) as select * from lens.records where kind='warehouses';
create view lens.inventory_movements with(security_invoker=true) as select * from lens.records where kind='moves';
create view lens.purchase_orders with(security_invoker=true) as select * from lens.records where kind='orders';
create view lens.invoices with(security_invoker=true) as select * from lens.records where kind='docs';
create view lens.invoice_extractions with(security_invoker=true) as select * from lens.records where kind='drafts';
create view lens.payments with(security_invoker=true) as select * from lens.records where kind='payments';
create view lens.expenses with(security_invoker=true) as select * from lens.records where kind='expenses';
create view lens.ai_messages with(security_invoker=true) as select * from lens.records where kind='chat';
create view lens.audit_logs with(security_invoker=true) as select * from lens.records where kind='audit';
create view lens.pilot_assessments with(security_invoker=true) as select * from lens.records where kind='pilot';
create view lens.contacts with(security_invoker=true) as select * from lens.records where kind='contacts';
create view lens.purchases with(security_invoker=true) as select * from lens.invoices where body->>'type'='Compra';
create view lens.sales with(security_invoker=true) as select * from lens.invoices where body->>'type'='Venta';
create view lens.suppliers with(security_invoker=true) as select * from lens.contacts where body->>'kind'='Proveedor';
create view lens.customers with(security_invoker=true) as select * from lens.contacts where body->>'kind'='Cliente';
create view lens.product_variants with(security_invoker=true) as select business_id,body->>'sku' as sku,body->'extra' as attributes from lens.products;
create view lens.inventory_balances with(security_invoker=true) as select business_id,body->>'sku' as sku,b.key warehouse,b.value::integer stock from lens.products cross join lateral jsonb_each_text(body->'stock') b;
create view lens.product_aliases with(security_invoker=true) as select owner,a.key alias,a.value sku from public.lens_spaces cross join lateral jsonb_each_text(data->'aliases') a;
create view lens.purchase_items with(security_invoker=true) as select business_id,seq,l.value item from lens.purchases cross join lateral jsonb_array_elements(body->'items') l;
create view lens.sale_items with(security_invoker=true) as select business_id,seq,l.value item from lens.sales cross join lateral jsonb_array_elements(body->'items') l;
create view lens.purchase_order_items with(security_invoker=true) as select business_id,seq,body->>'sku' sku,body->>'pending' pending from lens.purchase_orders;
create view lens.invoice_documents with(security_invoker=true) as select business_id,seq,body->>'hash' hash from lens.invoices where length(body->>'hash')>0;
create view lens.accounts_receivable with(security_invoker=true) as select * from lens.sales where (body->>'balance')::numeric>0;
create view lens.accounts_payable with(security_invoker=true) as select * from lens.purchases where (body->>'balance')::numeric>0;
create view lens.pilot_participants with(security_invoker=true) as select distinct business_id,body->>'Código' code from lens.pilot_assessments;
create view lens.ai_conversations with(security_invoker=true) as select business_id,count(*) messages from lens.ai_messages group by business_id;
grant select on all tables in schema lens to authenticated;
create function public.lens_commit(payload jsonb) returns void language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); old_state jsonb; rev bigint; k text;
begin
if uid is null or octet_length(payload::text)>12000000 then raise exception 'invalid request'; end if;
perform pg_advisory_xact_lock(hashtextextended(uid::text,0));
select data into old_state from public.lens_spaces where owner=uid;
rev:=coalesce((old_state->>'rev')::bigint,0)+1;
if (payload->>'rev')::bigint is distinct from rev or jsonb_typeof(payload->'products') is distinct from 'array' or jsonb_typeof(payload->'docs') is distinct from 'array' or jsonb_array_length(payload->'audit') is distinct from rev then raise exception 'stale revision';end if;
if exists(select from jsonb_array_elements(old_state->'audit') with ordinality a where payload->'audit'->(a.ordinality::int-1) is distinct from a.value)
or exists(select from jsonb_array_elements(old_state->'moves') with ordinality a where payload->'moves'->(a.ordinality::int-1) is distinct from a.value)
or exists(select from jsonb_array_elements(old_state->'docs') with ordinality a where (payload->'docs'->(a.ordinality::int-1))-'balance' is distinct from a.value-'balance')
then raise exception 'immutable history';end if;
if exists(select from jsonb_array_elements(payload->'products') p where coalesce((p->>'cost')::numeric,-1)<0 or coalesce((p->>'price')::numeric,-1)<0 or length(trim(coalesce(p->>'sku','')))=0)
or exists(select from jsonb_array_elements(payload->'docs') r where coalesce((r->>'total')::numeric,-1)<0 or (r->>'balance')::numeric not between 0 and (r->>'total')::numeric)
or exists(select from jsonb_array_elements(payload->'moves') m where (m->>'after')::int<0 or (m->>'before')::int+(m->>'delta')::int<>(m->>'after')::int)
then raise exception 'invalid values';end if;
insert into public.lens_spaces values(uid,payload,now()) on conflict(owner) do update set data=excluded.data,updated_at=now();
insert into lens.profiles(id) values(uid) on conflict do nothing;
insert into lens.businesses values(uid,payload->>'name') on conflict(id) do update set name=excluded.name;
insert into lens.business_members values(uid,uid,'owner') on conflict do nothing;
foreach k in array array['products','categories','warehouses','moves','orders','docs','drafts','payments','expenses','chat','audit','pilot','contacts'] loop
if old_state->k is not distinct from payload->k then continue;end if;
delete from lens.records where business_id=uid and kind=k;
insert into lens.records(business_id,kind,seq,body) select uid,k,ordinality,value from jsonb_array_elements(payload->k) with ordinality;
end loop;
if exists(select from (select warehouse,sku,stock from lens.inventory_balances where business_id=uid) b full join
(select body->>'wh' warehouse,body->>'sku' sku,sum((body->>'delta')::int) units from lens.inventory_movements where business_id=uid group by 1,2) m using(warehouse,sku) where coalesce(stock,0)<>coalesce(units,0) or stock<0) then raise exception 'unbalanced inventory';end if;
end $$;
revoke all on function public.lens_commit(jsonb) from public,anon;
grant execute on function public.lens_commit(jsonb) to authenticated;
commit;
