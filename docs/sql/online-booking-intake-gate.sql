-- Atomic request creation. Server-only; no payment, notification or confirmed visit.
-- Online request creation stays disabled until commercial/privacy approval and end-to-end tests.
alter table public.online_booking_requests
  add column address_line1 text check (char_length(address_line1) between 2 and 180),
  add column address_line2 text check (char_length(address_line2) <= 180),
  add column city text check (char_length(city) between 2 and 100);
create function public.goodspotless_request_booking_v1(p_user_id uuid, p_request_key uuid, p_data jsonb)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  v_email text; v_id uuid; v_ref text; v_owner uuid;
  v_minutes integer; v_beds integer; v_baths integer; v_extras text[];
  v_date date; v_postcode text; v_outward text; v_price integer;
  v_freq text; v_window text; v_access text; v_type text; v_name text; v_phone text;
  v_address text; v_address2 text; v_city text; v_locale text;
begin
  -- Fail closed until the business has approved live request intake.
  -- A later reviewed migration must deliberately replace this guard.
  return jsonb_build_object('error','intake_disabled','stored',false);
end;
$$;
revoke all on function public.goodspotless_request_booking_v1(uuid,uuid,jsonb) from public, anon, authenticated;
grant execute on function public.goodspotless_request_booking_v1(uuid,uuid,jsonb) to service_role;
