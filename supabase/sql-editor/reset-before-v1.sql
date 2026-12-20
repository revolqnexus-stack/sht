-- Run ONCE, only if you already ran the previous phase-0.sql.
-- Removes the payment, order, delivery, inventory, notification and analytics
-- objects it created. The database held no business data yet. Sign-ups in
-- auth.users are kept; profiles are recreated from them by phase-0.sql.
-- Afterwards, run phase-0.sql again.

drop trigger if exists on_auth_user_created on auth.users;

drop table if exists public.analytics_events       cascade;
drop table if exists public.notification_templates cascade;
drop table if exists public.notifications          cascade;
drop table if exists public.rate_limits            cascade;
drop table if exists public.audit_logs             cascade;
drop table if exists public.profiles               cascade;
drop table if exists public.roles                  cascade;

drop schema if exists app cascade;

drop type if exists public.staff_role           cascade;
drop type if exists public.publish_status       cascade;
drop type if exists public.content_language     cascade;
drop type if exists public.lead_source          cascade;
drop type if exists public.lead_status          cascade;
drop type if exists public.booklist_status      cascade;
drop type if exists public.order_status         cascade;
drop type if exists public.order_channel        cascade;
drop type if exists public.fulfilment_type      cascade;
drop type if exists public.payment_status       cascade;
drop type if exists public.payment_method       cascade;
drop type if exists public.stock_reason         cascade;
drop type if exists public.notebook_option_kind cascade;
drop type if exists public.notification_status  cascade;

-- Supabase projects ship pgcrypto already; only drop the ones added here.
drop extension if exists pg_trgm;
drop extension if exists unaccent;
