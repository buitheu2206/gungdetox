-- claim_payment_receipt_cleanup matches each stored receipt to its order by this expression;
-- without an index every hourly run scans all orders once per receipt older than 24 hours.
create index if not exists orders_receipt_path_idx
  on public.orders ((coalesce(payment_receipt_path, id::text || '/receipt')));
