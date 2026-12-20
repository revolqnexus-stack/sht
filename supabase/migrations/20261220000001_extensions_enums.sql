-- 0001 Extensions and enums (design §6, §6.1).
-- Safe to run more than once.

create extension if not exists pgcrypto with schema extensions;
create extension if not exists pg_trgm  with schema extensions;
create extension if not exists unaccent with schema extensions;
create extension if not exists citext   with schema extensions;

-- Private schema for helper functions. Not exposed through the API.
create schema if not exists app;

do $$
declare
  t record;
begin
  for t in
    select * from (values
      ('staff_role',           array['owner','manager','staff','delivery']),
      ('publish_status',       array['draft','published','archived']),
      ('content_language',     array['en','te','hi','bilingual','other']),
      ('lead_source',          array['school_form','notebook_configurator','callback','missing_school','kit_enquiry']),
      ('lead_status',          array['new','contacted','quoted','negotiating','won','lost']),
      ('booklist_status',      array['draft','verified','live']),
      ('order_status',         array['placed','confirmed','packed','out_for_delivery','delivered','cancelled']),
      ('order_channel',        array['online','shop','whatsapp','portal','admin']),
      ('fulfilment_type',      array['delivery','pickup']),
      ('payment_status',       array['pending','captured','failed','refunded']),
      ('payment_method',       array['razorpay','cash','upi','cheque','bank_transfer']),
      ('stock_reason',         array['opening','purchase','sale','return','adjustment','damage','edition_change']),
      ('notebook_option_kind', array['size','pages','ruling','cover','binding']),
      ('notification_status',  array['queued','sent','failed'])
    ) as v(name, labels)
  loop
    if not exists (
      select 1 from pg_type
      where typname = t.name and typnamespace = 'public'::regnamespace
    ) then
      execute format(
        'create type public.%I as enum (%s)',
        t.name,
        (select string_agg(quote_literal(l), ',') from unnest(t.labels) l)
      );
    end if;
  end loop;
end
$$;
