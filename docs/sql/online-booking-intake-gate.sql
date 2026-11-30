-- Atomic request creation for the existing GoodSpotless project.
-- No live intake until a subsequent reviewed migration changes the launch gate.
alter table public.online_booking_requests
  add column address_line1 text check (char_length(address_line1) between 2 and 180),
  add column address_line2 text check (char_length(address_line2) <= 180),
  add column city text check (char_length(city) between 2 and 100);

create function public.goodspotless_request_booking_v1(p_user_id uuid, p_request_key uuid, p_data jsonb)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  v_live_enabled constant boolean := false;
  v_dry_run boolean;
  v_id uuid; v_ref text; v_owner uuid;
  v_minutes integer; v_beds integer; v_baths integer; v_extras text[];
  v_date date; v_postcode text; v_outward text; v_price integer; v_suggested integer;
  v_freq text; v_window text; v_access text; v_type text; v_name text; v_phone text;
  v_address text; v_address2 text; v_city text; v_locale text; v_email text; v_products boolean;
begin
  if p_data is null or jsonb_typeof(p_data) <> 'object' then
    return jsonb_build_object('error','invalid_input','stored',false);
  end if;
  v_dry_run := coalesce((p_data->>'dryRun')::boolean,true);
  if not v_dry_run and not v_live_enabled then
    return jsonb_build_object('error','intake_disabled','stored',false);
  end if;
  v_minutes := (p_data->>'durationMinutes')::integer;
  v_beds := (p_data->>'bedrooms')::integer;
  v_baths := (p_data->>'bathrooms')::integer;
  v_freq := p_data->>'frequency';
  v_products := (p_data->>'bringProducts')::boolean;
  if v_minutes is null or v_beds is null or v_baths is null or v_freq is null or v_products is null
     or v_minutes not between 180 and 480 or v_minutes % 30 <> 0
     or v_beds not between 0 and 10 or v_baths not between 0 and 10
     or v_freq not in ('once','weekly','fortnightly','multiple')
     or coalesce(jsonb_typeof(p_data->'extras'),'') <> 'array' then
     return jsonb_build_object('error','invalid_quote','stored',false);
  end if;
  select coalesce(array_agg(x),array[]::text[]) into v_extras
  from jsonb_array_elements_text(p_data->'extras') as x;
  if cardinality(v_extras)>5 or exists(select 1 from unnest(v_extras) x where x is null or x not in ('ironing','laundry','windows','fridge','oven'))
     or cardinality(v_extras)<>(select count(distinct x) from unnest(v_extras) x) then
     return jsonb_build_object('error','invalid_extras','stored',false);
  end if;
  v_suggested := greatest(180,90+30*v_beds+30*v_baths+30*cardinality(v_extras)+case when 'oven'=any(v_extras) then 30 else 0 end);
  v_price := round(v_minutes::numeric*(case when v_freq='once' then 2250 else 1990 end)/60)::integer + case when v_products then 600 else 0 end;
  if v_dry_run then
    return jsonb_build_object('stored',false,'provisional',true,'totalPence',v_price,'suggestedMinutes',v_suggested,'requiresTailoredQuote',v_minutes<v_suggested or v_suggested>480);
  end if;
  -- Prices for one-off and supplies remain provisional; only published regular rate can be enabled.
  if v_freq not in ('weekly','fortnightly') or v_products or v_minutes<v_suggested or v_suggested>480 then
    return jsonb_build_object('error','manual_quote_required','stored',false);
  end if;
  if p_user_id is null or p_request_key is null or (p_data->>'privacyAccepted') is distinct from 'true' then
    return jsonb_build_object('error','consent_or_auth_required','stored',false);
  end if;
  v_date := (p_data->>'date')::date;
  v_postcode := upper(trim(p_data->>'postcode'));
  v_outward := split_part(v_postcode,' ',1);
  v_window := p_data->>'arrivalWindow'; v_access := p_data->>'accessPreference';
  v_type := p_data->>'homeType'; v_name := trim(p_data->>'name'); v_phone := trim(p_data->>'phone');
  v_email := lower(trim(p_data->>'verifiedEmail')); v_address := trim(p_data->>'addressLine1');
  v_address2 := nullif(trim(p_data->>'addressLine2'),''); v_city := trim(p_data->>'city'); v_locale := p_data->>'locale';
  if v_date is null or v_date < (now() at time zone 'Europe/London')::date
     or v_postcode is null or v_postcode !~ '^[A-Z]{1,2}[0-9][A-Z0-9]? [0-9][A-Z]{2}$'
     or v_window is null or v_window not in ('morning','afternoon','flexible')
     or v_access is null or v_access not in ('someone','keys','concierge','lockbox')
     or v_type is null or v_type not in ('flat','house','studio','other')
     or v_name is null or char_length(v_name) not between 2 and 100
     or v_phone is null or v_phone !~ '^\+[1-9][0-9]{6,14}$'
     or v_email is null or char_length(v_email)>255 or v_email !~ '^[^ @]+@[^ @]+\.[^ @]+$'
     or v_address is null or char_length(v_address) not between 2 and 180
     or char_length(v_address2)>180 or v_city is null or char_length(v_city) not between 2 and 100
     or v_locale is null or v_locale not in ('en','pt') then
    return jsonb_build_object('error','invalid_details','stored',false);
  end if;
  -- Serialize per user and idempotency key to avoid duplicate enquiry + booking.
  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text,0));
  perform pg_advisory_xact_lock(hashtextextended(p_request_key::text,1));
  select b.customer_user_id,e.reference into v_owner,v_ref from public.online_booking_requests b
    join public.enquiries e on e.id=b.enquiry_id where b.request_key=p_request_key;
  if found then
    if v_owner is distinct from p_user_id then return jsonb_build_object('error','request_conflict','stored',false); end if;
    return jsonb_build_object('stored',true,'reference',v_ref,'status','requested','duplicate',true);
  end if;
  if (select count(*) from public.online_booking_requests where customer_user_id=p_user_id and created_at>now()-interval '24 hours')>=5 then
    return jsonb_build_object('error','rate_limited','stored',false);
  end if;
  insert into public.enquiries(service,home_type,bedrooms,bathrooms,frequency,postcode,outward_code,preferred_date,time_window,name,phone_e164,email,privacy_accepted_at,marketing_opt_in,locale,notes)
    values('regular-domestic-cleaning',v_type,v_beds,v_baths,v_freq,v_postcode,v_outward,v_date,v_window,v_name,v_phone,v_email,now(),false,v_locale,'Online booking request — not confirmed')
    returning id,reference into v_id,v_ref;
  insert into public.online_booking_requests(request_key,enquiry_id,customer_user_id,duration_minutes,frequency,extras,bring_products,access_preference,requested_date,arrival_window,quote_total_pence,quote_version,address_line1,address_line2,city)
    values(p_request_key,v_id,p_user_id,v_minutes,v_freq,v_extras,v_products,v_access,v_date,v_window,v_price,'regular-v1',v_address,v_address2,v_city);
  return jsonb_build_object('stored',true,'reference',v_ref,'status','requested','paymentCreated',false);
exception when invalid_text_representation or numeric_value_out_of_range or datetime_field_overflow or invalid_datetime_format then
  return jsonb_build_object('error','invalid_input','stored',false);
end;
$$;
revoke all on function public.goodspotless_request_booking_v1(uuid,uuid,jsonb) from public, anon, authenticated;
grant execute on function public.goodspotless_request_booking_v1(uuid,uuid,jsonb) to service_role;
