-- MediStock Production Security Hardening Migration
-- Safe, non-destructive, idempotent migration to be applied AFTER 001_initial_schema.sql.
-- Execute in Supabase SQL Editor (Project -> SQL Editor -> New Query).

-- ============================================================================
-- 1. ADDITIVE SCHEMA ENHANCEMENTS (Non-destructive)
-- ============================================================================

ALTER TABLE public.invoices
  ADD COLUMN IF NOT EXISTS payment_reference TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS paid_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS confirmed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL;

ALTER TABLE public.verification_requests
  ADD COLUMN IF NOT EXISTS reviewer_notes TEXT DEFAULT '';

-- Enforce 1 invoice per order to prevent duplicate billing records
CREATE UNIQUE INDEX IF NOT EXISTS idx_invoices_order_id_unique
  ON public.invoices(order_id);

CREATE INDEX IF NOT EXISTS idx_verification_requests_profile
  ON public.verification_requests(profile_id);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at
  ON public.audit_logs(created_at DESC);

-- ============================================================================
-- 2. HARDENED HELPER FUNCTIONS (Safe search_path, strict privileges)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.current_user_status()
RETURNS public.account_status
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT status FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.is_verified_user()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND status = 'Verified'
  );
$$;

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Internal-only helper to append tamper-proof audit logs (revoked from client roles)
CREATE OR REPLACE FUNCTION public.write_audit_log(
  p_actor_id UUID,
  p_actor_name TEXT,
  p_actor_role public.user_role,
  p_action TEXT,
  p_target TEXT,
  p_status TEXT DEFAULT 'Success'
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  INSERT INTO public.audit_logs (
    actor_id,
    actor_name,
    actor_role,
    action,
    target,
    status
  )
  VALUES (
    p_actor_id,
    COALESCE(NULLIF(TRIM(p_actor_name), ''), 'System'),
    p_actor_role,
    p_action,
    p_target,
    COALESCE(NULLIF(TRIM(p_status), ''), 'Success')
  );
END;
$$;

-- Internal-only helper to create trusted system notifications (revoked from client roles)
CREATE OR REPLACE FUNCTION public.create_notification(
  p_user_id UUID,
  p_title TEXT,
  p_message TEXT,
  p_type TEXT DEFAULT 'info'
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF p_user_id IS NULL THEN
    RETURN;
  END IF;

  INSERT INTO public.notifications (
    user_id,
    title,
    message,
    type,
    read
  )
  VALUES (
    p_user_id,
    p_title,
    p_message,
    COALESCE(NULLIF(TRIM(p_type), ''), 'info'),
    FALSE
  );
END;
$$;

-- Harden signup trigger with safe search_path
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  requested_role TEXT;
  safe_role public.user_role;
BEGIN
  requested_role := LOWER(COALESCE(NEW.raw_user_meta_data->>'role', 'retailer'));

  -- Admin registration is strictly prohibited from public signup.
  IF requested_role = 'wholesaler' THEN
    safe_role := 'wholesaler';
  ELSE
    safe_role := 'retailer';
  END IF;

  INSERT INTO public.profiles (
    id,
    email,
    role,
    full_name,
    business_name,
    phone,
    location,
    license_no,
    status
  )
  VALUES (
    NEW.id,
    NEW.email,
    safe_role,
    COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'full_name'), ''), split_part(NEW.email, '@', 1)),
    COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'business_name'), ''), 'Registered ' || INITCAP(safe_role::text)),
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    COALESCE(NEW.raw_user_meta_data->>'location', ''),
    COALESCE(NEW.raw_user_meta_data->>'license_no', ''),
    'Pending'
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.verification_requests (profile_id, documents, status)
  VALUES (NEW.id, '["Submitted Registration License Info"]'::jsonb, 'Pending');

  PERFORM public.write_audit_log(
    NEW.id,
    COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'business_name'), ''), NEW.email),
    safe_role,
    'Registered new ' || safe_role::text || ' account (Pending verification)',
    NEW.email,
    'Pending'
  );

  RETURN NEW;
END;
$$;

-- ============================================================================
-- 3. PROFILE INTEGRITY & ANTI-ESCALATION TRIGGER
-- ============================================================================

CREATE OR REPLACE FUNCTION public.prevent_profile_privilege_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  is_trusted_db_admin BOOLEAN;
BEGIN
  -- Allow direct SQL Editor, service_role, or trusted SECURITY DEFINER RPCs
  is_trusted_db_admin := (
    current_user IN ('postgres', 'supabase_admin', 'service_role')
    OR COALESCE(auth.jwt()->>'role', '') = 'service_role'
  );

  IF is_trusted_db_admin THEN
    RETURN NEW;
  END IF;

  -- Protected immutable fields for all API users
  IF NEW.id IS DISTINCT FROM OLD.id THEN
    RAISE EXCEPTION 'Profile ID cannot be modified.';
  END IF;

  IF NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'Profile created_at cannot be modified.';
  END IF;

  -- Only Verified Admins can change role, status, or email
  IF NOT (public.current_user_role() = 'admin' AND public.is_verified_user()) THEN
    IF NEW.role IS DISTINCT FROM OLD.role THEN
      RAISE EXCEPTION 'Only verified administrators can change user roles.';
    END IF;
    IF NEW.status IS DISTINCT FROM OLD.status THEN
      RAISE EXCEPTION 'Only verified administrators can change account verification status.';
    END IF;
    IF NEW.email IS DISTINCT FROM OLD.email THEN
      RAISE EXCEPTION 'Account email must be changed through Supabase Auth verification.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_no_escalation ON public.profiles;
CREATE TRIGGER trg_profiles_no_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_profile_privilege_escalation();

-- ============================================================================
-- 4. ORDER, WHOLESALER, AND INVOICE INTEGRITY TRIGGERS & RPCS
-- ============================================================================

-- Guard updates to orders: wholesalers can only advance permitted statuses on own orders
CREATE OR REPLACE FUNCTION public.guard_order_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  is_trusted_db_admin BOOLEAN;
  caller_role public.user_role;
BEGIN
  -- Allow direct SQL Editor, service_role, or trusted SECURITY DEFINER RPCs
  is_trusted_db_admin := (
    current_user IN ('postgres', 'supabase_admin', 'service_role')
    OR COALESCE(auth.jwt()->>'role', '') = 'service_role'
  );

  IF is_trusted_db_admin THEN
    RETURN NEW;
  END IF;

  caller_role := public.current_user_role();

  IF NOT public.is_verified_user() THEN
    RAISE EXCEPTION 'Account must be Verified to modify orders.';
  END IF;

  -- Financial & ownership fields are always immutable after order creation
  IF NEW.id IS DISTINCT FROM OLD.id
     OR NEW.order_code IS DISTINCT FROM OLD.order_code
     OR NEW.retailer_id IS DISTINCT FROM OLD.retailer_id
     OR NEW.wholesaler_id IS DISTINCT FROM OLD.wholesaler_id
     OR NEW.total_amount IS DISTINCT FROM OLD.total_amount
     OR NEW.payment_terms IS DISTINCT FROM OLD.payment_terms
     OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'Order ownership and financial fields cannot be modified.';
  END IF;

  IF caller_role = 'wholesaler' THEN
    IF OLD.wholesaler_id IS DISTINCT FROM auth.uid() THEN
      RAISE EXCEPTION 'You can only update orders assigned to your distributorship.';
    END IF;

    IF NEW.notes IS DISTINCT FROM OLD.notes THEN
      RAISE EXCEPTION 'Wholesalers cannot alter retailer order notes.';
    END IF;

    -- Enforce valid status state machine
    IF NEW.status IS DISTINCT FROM OLD.status THEN
      IF OLD.status = 'Pending' AND NEW.status IN ('Accepted', 'Rejected') THEN
        NULL;
      ELSIF OLD.status = 'Accepted' AND NEW.status = 'Processing' THEN
        NULL;
      ELSIF OLD.status = 'Processing' AND NEW.status = 'Completed' THEN
        NULL;
      ELSE
        RAISE EXCEPTION 'Invalid order status transition from % to %.', OLD.status, NEW.status;
      END IF;
    END IF;
  ELSIF caller_role <> 'admin' THEN
    RAISE EXCEPTION 'Only the assigned wholesaler or an administrator can update order status.';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_orders_guard_update ON public.orders;
CREATE TRIGGER trg_orders_guard_update
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.guard_order_update();

-- Side effects on order status transitions: stock restoration on Reject, invoice creation on Accept, audit & notification
CREATE OR REPLACE FUNCTION public.handle_order_status_side_effects()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_subtotal NUMERIC(12, 2);
  v_gst NUMERIC(12, 2);
  v_inv_number TEXT;
  v_ws_name TEXT;
  v_ret_name TEXT;
BEGIN
  IF NEW.status IS NOT DISTINCT FROM OLD.status THEN
    RETURN NEW;
  END IF;

  SELECT business_name INTO v_ws_name FROM public.profiles WHERE id = NEW.wholesaler_id;
  SELECT business_name INTO v_ret_name FROM public.profiles WHERE id = NEW.retailer_id;

  -- Restore reserved inventory if a Pending order is Rejected
  IF OLD.status = 'Pending' AND NEW.status = 'Rejected' THEN
    UPDATE public.medicines m
    SET stock = m.stock + oi.qty
    FROM public.order_items oi
    WHERE oi.order_id = NEW.id
      AND oi.medicine_id = m.id;
  END IF;

  -- Generate authoritative invoice when order is Accepted
  IF OLD.status = 'Pending' AND NEW.status = 'Accepted' THEN
    v_subtotal := ROUND((NEW.total_amount / 1.12)::numeric, 2);
    v_gst := ROUND((NEW.total_amount - v_subtotal)::numeric, 2);
    v_inv_number := 'INV-MS-' || TO_CHAR(NOW(), 'YYYY') || '-' || UPPER(SUBSTRING(REPLACE(NEW.id::text, '-', ''), 1, 6));

    INSERT INTO public.invoices (
      invoice_number,
      order_id,
      retailer_id,
      wholesaler_id,
      subtotal,
      gst_amount,
      total_amount,
      status
    )
    VALUES (
      v_inv_number,
      NEW.id,
      NEW.retailer_id,
      NEW.wholesaler_id,
      v_subtotal,
      v_gst,
      NEW.total_amount,
      'Pending'
    )
    ON CONFLICT (order_id) DO NOTHING;
  END IF;

  PERFORM public.create_notification(
    NEW.retailer_id,
    'Order ' || NEW.order_code || ' ' || NEW.status::text,
    'Status updated to ' || NEW.status::text || ' by ' || COALESCE(v_ws_name, 'Wholesaler') || '.',
    CASE WHEN NEW.status = 'Rejected' THEN 'danger' ELSE 'success' END
  );

  PERFORM public.write_audit_log(
    COALESCE(auth.uid(), NEW.wholesaler_id),
    COALESCE(v_ws_name, 'System'),
    COALESCE(public.current_user_role(), 'wholesaler'),
    'Updated order ' || NEW.order_code || ' to ' || NEW.status::text,
    COALESCE(v_ret_name, NEW.order_code),
    CASE WHEN NEW.status = 'Rejected' THEN 'Warning' ELSE 'Success' END
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_orders_status_side_effects ON public.orders;
CREATE TRIGGER trg_orders_status_side_effects
  AFTER UPDATE OF status ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.handle_order_status_side_effects();

-- Transactional order placement RPC: validates roles, verification, ownership, MOQ, stock, and calculates totals server-side
CREATE OR REPLACE FUNCTION public.place_order(
  p_wholesaler_id UUID,
  p_items JSONB,
  p_payment_terms TEXT DEFAULT 'Net 15 Days',
  p_notes TEXT DEFAULT ''
)
RETURNS TABLE (
  order_id UUID,
  order_code TEXT,
  total_amount NUMERIC(12, 2)
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_retailer_id UUID;
  v_retailer_name TEXT;
  v_wholesaler_name TEXT;
  v_order_id UUID;
  v_order_code TEXT;
  v_total NUMERIC(12, 2) := 0;
  v_item RECORD;
  v_med RECORD;
  v_line_total NUMERIC(12, 2);
  v_item_count INTEGER := 0;
BEGIN
  v_retailer_id := auth.uid();
  IF v_retailer_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required to place an order.';
  END IF;

  -- Verify caller is a Verified Retailer
  SELECT business_name INTO v_retailer_name
  FROM public.profiles
  WHERE id = v_retailer_id
    AND role = 'retailer'
    AND status = 'Verified';

  IF v_retailer_name IS NULL THEN
    RAISE EXCEPTION 'Only verified retailer accounts can submit purchase requests.';
  END IF;

  -- Verify target wholesaler is Verified
  SELECT business_name INTO v_wholesaler_name
  FROM public.profiles
  WHERE id = p_wholesaler_id
    AND role = 'wholesaler'
    AND status = 'Verified';

  IF v_wholesaler_name IS NULL THEN
    RAISE EXCEPTION 'Selected wholesaler is not verified or unavailable.';
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Order must contain at least one medicine item.';
  END IF;

  -- Validate raw item structure before locking
  IF EXISTS (
    SELECT 1
    FROM jsonb_array_elements(p_items) elem
    WHERE (elem->>'medicine_id') IS NULL
       OR COALESCE((elem->>'qty')::integer, 0) < 1
  ) THEN
    RAISE EXCEPTION 'Each order item requires a valid medicine_id and quantity >= 1.';
  END IF;

  v_order_code := 'ORD-MS-' || TO_CHAR(NOW(), 'YYMMDD') || '-' || UPPER(SUBSTRING(REPLACE(gen_random_uuid()::text, '-', ''), 1, 5));

  INSERT INTO public.orders (
    order_code,
    retailer_id,
    wholesaler_id,
    status,
    total_amount,
    payment_terms,
    notes
  )
  VALUES (
    v_order_code,
    v_retailer_id,
    p_wholesaler_id,
    'Pending',
    0,
    COALESCE(NULLIF(TRIM(p_payment_terms), ''), 'Net 15 Days'),
    COALESCE(TRIM(p_notes), '')
  )
  RETURNING id INTO v_order_id;

  -- Aggregate quantities per medicine and lock rows in deterministic ID order
  FOR v_item IN
    SELECT
      (elem->>'medicine_id')::uuid AS medicine_id,
      SUM((elem->>'qty')::integer)::integer AS qty
    FROM jsonb_array_elements(p_items) elem
    GROUP BY (elem->>'medicine_id')::uuid
    ORDER BY (elem->>'medicine_id')::uuid
  LOOP
    v_item_count := v_item_count + 1;

    SELECT * INTO v_med
    FROM public.medicines
    WHERE id = v_item.medicine_id
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Medicine % does not exist.', v_item.medicine_id;
    END IF;

    IF v_med.wholesaler_id IS DISTINCT FROM p_wholesaler_id THEN
      RAISE EXCEPTION 'Medicine % does not belong to the selected wholesaler.', v_med.name;
    END IF;

    IF v_item.qty < v_med.moq THEN
      RAISE EXCEPTION 'Quantity for % (%) is below minimum order quantity (%).', v_med.name, v_item.qty, v_med.moq;
    END IF;

    IF v_med.stock < v_item.qty THEN
      RAISE EXCEPTION 'Insufficient stock for % (requested %, available %).', v_med.name, v_item.qty, v_med.stock;
    END IF;

    v_line_total := ROUND((v_med.price * v_item.qty)::numeric, 2);
    v_total := v_total + v_line_total;

    UPDATE public.medicines
    SET stock = stock - v_item.qty
    WHERE id = v_med.id;

    INSERT INTO public.order_items (
      order_id,
      medicine_id,
      medicine_name,
      strength,
      qty,
      unit_price,
      line_total
    )
    VALUES (
      v_order_id,
      v_med.id,
      v_med.name,
      v_med.strength,
      v_item.qty,
      v_med.price,
      v_line_total
    );
  END LOOP;

  IF v_item_count = 0 THEN
    RAISE EXCEPTION 'Order must contain at least one valid item.';
  END IF;

  UPDATE public.orders
  SET total_amount = v_total
  WHERE id = v_order_id;

  PERFORM public.create_notification(
    p_wholesaler_id,
    'New Purchase Request ' || v_order_code,
    v_retailer_name || ' submitted a purchase request totaling Rs. ' || v_total::text || '.',
    'info'
  );

  PERFORM public.write_audit_log(
    v_retailer_id,
    v_retailer_name,
    'retailer',
    'Placed purchase request ' || v_order_code,
    v_wholesaler_name,
    'Success'
  );

  RETURN QUERY SELECT v_order_id, v_order_code, v_total;
END;
$$;

-- Wholesaler / Admin RPC to update order status cleanly
CREATE OR REPLACE FUNCTION public.update_order_status(
  p_order_id UUID,
  p_new_status public.order_status
)
RETURNS public.orders
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_updated public.orders;
BEGIN
  UPDATE public.orders
  SET status = p_new_status
  WHERE id = p_order_id
  RETURNING * INTO v_updated;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found or you are not authorized to update it.';
  END IF;

  RETURN v_updated;
END;
$$;

-- Invoice integrity guard trigger
CREATE OR REPLACE FUNCTION public.guard_invoice_integrity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_order RECORD;
BEGIN
  SELECT id, retailer_id, wholesaler_id, total_amount
  INTO v_order
  FROM public.orders
  WHERE id = NEW.order_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invoice must reference a valid order.';
  END IF;

  IF NEW.retailer_id IS DISTINCT FROM v_order.retailer_id
     OR NEW.wholesaler_id IS DISTINCT FROM v_order.wholesaler_id
     OR NEW.total_amount IS DISTINCT FROM v_order.total_amount THEN
    RAISE EXCEPTION 'Invoice participants and total amount must match the linked order.';
  END IF;

  IF ROUND((NEW.subtotal + NEW.gst_amount)::numeric, 2) IS DISTINCT FROM ROUND(NEW.total_amount::numeric, 2) THEN
    RAISE EXCEPTION 'Invoice subtotal + gst_amount must equal total_amount.';
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF NEW.id IS DISTINCT FROM OLD.id
       OR NEW.invoice_number IS DISTINCT FROM OLD.invoice_number
       OR NEW.order_id IS DISTINCT FROM OLD.order_id
       OR NEW.retailer_id IS DISTINCT FROM OLD.retailer_id
       OR NEW.wholesaler_id IS DISTINCT FROM OLD.wholesaler_id
       OR NEW.subtotal IS DISTINCT FROM OLD.subtotal
       OR NEW.gst_amount IS DISTINCT FROM OLD.gst_amount
       OR NEW.total_amount IS DISTINCT FROM OLD.total_amount
       OR NEW.issue_date IS DISTINCT FROM OLD.issue_date THEN
      RAISE EXCEPTION 'Invoice financial and ownership fields are immutable.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_invoices_guard_integrity ON public.invoices;
CREATE TRIGGER trg_invoices_guard_integrity
  BEFORE INSERT OR UPDATE ON public.invoices
  FOR EACH ROW EXECUTE FUNCTION public.guard_invoice_integrity();

-- Trusted invoice payment confirmation RPC (only Verified Wholesaler of the invoice or Verified Admin — NEVER Retailers)
CREATE OR REPLACE FUNCTION public.confirm_invoice_payment(
  p_invoice_id UUID,
  p_payment_reference TEXT
)
RETURNS public.invoices
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_caller_id UUID;
  v_caller_role public.user_role;
  v_inv public.invoices;
  v_actor_name TEXT;
BEGIN
  v_caller_id := auth.uid();
  IF v_caller_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required.';
  END IF;

  v_caller_role := public.current_user_role();
  IF NOT public.is_verified_user() OR v_caller_role NOT IN ('wholesaler', 'admin') THEN
    RAISE EXCEPTION 'Only the billing wholesaler (verified) or an administrator can confirm invoice payment.';
  END IF;

  IF NULLIF(TRIM(COALESCE(p_payment_reference, '')), '') IS NULL THEN
    RAISE EXCEPTION 'A non-empty payment reference is required to confirm payment.';
  END IF;

  SELECT * INTO v_inv
  FROM public.invoices
  WHERE id = p_invoice_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invoice not found.';
  END IF;

  IF v_caller_role = 'wholesaler' AND v_inv.wholesaler_id IS DISTINCT FROM v_caller_id THEN
    RAISE EXCEPTION 'You can only confirm payments for your own invoices.';
  END IF;

  IF v_inv.status = 'Paid' THEN
    RETURN v_inv;
  END IF;

  UPDATE public.invoices
  SET status = 'Paid',
      payment_reference = TRIM(p_payment_reference),
      paid_at = NOW(),
      confirmed_by = v_caller_id
  WHERE id = p_invoice_id
  RETURNING * INTO v_inv;

  SELECT business_name INTO v_actor_name FROM public.profiles WHERE id = v_caller_id;

  PERFORM public.create_notification(
    v_inv.retailer_id,
    'Payment Confirmed: ' || v_inv.invoice_number,
    'Invoice ' || v_inv.invoice_number || ' marked Paid (Ref: ' || TRIM(p_payment_reference) || ').',
    'success'
  );

  PERFORM public.write_audit_log(
    v_caller_id,
    COALESCE(v_actor_name, 'Wholesaler'),
    v_caller_role,
    'Confirmed payment for invoice ' || v_inv.invoice_number,
    v_inv.invoice_number,
    'Success'
  );

  RETURN v_inv;
END;
$$;

-- ============================================================================
-- 5. ADMIN ACCOUNT VERIFICATION & STATUS RPCS
-- ============================================================================

CREATE OR REPLACE FUNCTION public.review_verification_request(
  p_verification_id UUID,
  p_decision public.verification_status,
  p_notes TEXT DEFAULT ''
)
RETURNS public.verification_requests
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_admin_id UUID;
  v_admin_name TEXT;
  v_req public.verification_requests;
  v_new_account_status public.account_status;
  v_target_name TEXT;
BEGIN
  v_admin_id := auth.uid();
  IF v_admin_id IS NULL OR public.current_user_role() <> 'admin' OR NOT public.is_verified_user() THEN
    RAISE EXCEPTION 'Only verified administrators can review verification requests.';
  END IF;

  IF p_decision NOT IN ('Approved', 'Rejected') THEN
    RAISE EXCEPTION 'Decision must be Approved or Rejected.';
  END IF;

  SELECT * INTO v_req
  FROM public.verification_requests
  WHERE id = p_verification_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Verification request not found.';
  END IF;

  v_new_account_status := CASE WHEN p_decision = 'Approved' THEN 'Verified'::public.account_status ELSE 'Rejected'::public.account_status END;

  UPDATE public.verification_requests
  SET status = p_decision,
      reviewed_by = v_admin_id,
      reviewed_at = NOW(),
      reviewer_notes = COALESCE(TRIM(p_notes), '')
  WHERE id = p_verification_id
  RETURNING * INTO v_req;

  UPDATE public.profiles
  SET status = v_new_account_status
  WHERE id = v_req.profile_id
  RETURNING business_name INTO v_target_name;

  SELECT business_name INTO v_admin_name FROM public.profiles WHERE id = v_admin_id;

  PERFORM public.create_notification(
    v_req.profile_id,
    'Account Verification ' || p_decision::text,
    CASE
      WHEN p_decision = 'Approved' THEN 'Your business verification has been approved. Full portal features are now enabled.'
      ELSE 'Your business verification was rejected. ' || COALESCE(NULLIF(TRIM(p_notes), ''), 'Please review your license details.')
    END,
    CASE WHEN p_decision = 'Approved' THEN 'success' ELSE 'danger' END
  );

  PERFORM public.write_audit_log(
    v_admin_id,
    COALESCE(v_admin_name, 'Platform Admin'),
    'admin',
    p_decision::text || ' verification request',
    COALESCE(v_target_name, v_req.profile_id::text),
    CASE WHEN p_decision = 'Approved' THEN 'Success' ELSE 'Warning' END
  );

  RETURN v_req;
END;
$$;

CREATE OR REPLACE FUNCTION public.set_account_status(
  p_profile_id UUID,
  p_new_status public.account_status
)
RETURNS public.profiles
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_admin_id UUID;
  v_admin_name TEXT;
  v_profile public.profiles;
BEGIN
  v_admin_id := auth.uid();
  IF v_admin_id IS NULL OR public.current_user_role() <> 'admin' OR NOT public.is_verified_user() THEN
    RAISE EXCEPTION 'Only verified administrators can change account statuses.';
  END IF;

  IF p_profile_id = v_admin_id AND p_new_status <> 'Verified' THEN
    RAISE EXCEPTION 'Administrators cannot suspend or reject their own active account.';
  END IF;

  UPDATE public.profiles
  SET status = p_new_status
  WHERE id = p_profile_id
  RETURNING * INTO v_profile;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Target profile not found.';
  END IF;

  SELECT business_name INTO v_admin_name FROM public.profiles WHERE id = v_admin_id;

  PERFORM public.create_notification(
    p_profile_id,
    'Account Status Updated: ' || p_new_status::text,
    'Your MediStock account status has been updated to ' || p_new_status::text || '.',
    CASE WHEN p_new_status IN ('Suspended', 'Rejected') THEN 'danger' ELSE 'info' END
  );

  PERFORM public.write_audit_log(
    v_admin_id,
    COALESCE(v_admin_name, 'Platform Admin'),
    'admin',
    'Set account status to ' || p_new_status::text,
    v_profile.business_name,
    CASE WHEN p_new_status IN ('Suspended', 'Rejected') THEN 'Warning' ELSE 'Success' END
  );

  RETURN v_profile;
END;
$$;

-- ============================================================================
-- 6. TAMPER-PROOF AUDIT LOGS & NOTIFICATIONS TRIGGERS
-- ============================================================================

CREATE OR REPLACE FUNCTION public.prevent_audit_log_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  RAISE EXCEPTION 'Audit logs are immutable and cannot be modified or deleted.';
END;
$$;

DROP TRIGGER IF EXISTS trg_audit_logs_immutable ON public.audit_logs;
CREATE TRIGGER trg_audit_logs_immutable
  BEFORE UPDATE OR DELETE ON public.audit_logs
  FOR EACH ROW EXECUTE FUNCTION public.prevent_audit_log_mutation();

CREATE OR REPLACE FUNCTION public.guard_notification_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  IF NEW.id IS DISTINCT FROM OLD.id
     OR NEW.user_id IS DISTINCT FROM OLD.user_id
     OR NEW.title IS DISTINCT FROM OLD.title
     OR NEW.message IS DISTINCT FROM OLD.message
     OR NEW.type IS DISTINCT FROM OLD.type
     OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'Only notification read status may be updated.';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notifications_guard_update ON public.notifications;
CREATE TRIGGER trg_notifications_guard_update
  BEFORE UPDATE ON public.notifications
  FOR EACH ROW EXECUTE FUNCTION public.guard_notification_update();

-- ============================================================================
-- 7. HARDENED RLS POLICIES ACROSS ALL TABLES
-- ============================================================================

-- PROFILES
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid());

DROP POLICY IF EXISTS "Authenticated users can view verified wholesalers" ON public.profiles;
CREATE POLICY "Authenticated users can view verified wholesalers"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (
    role = 'wholesaler'
    AND status = 'Verified'
    AND public.current_user_status() IN ('Verified', 'Pending')
  );

DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (public.current_user_role() = 'admin' AND public.is_verified_user());

DROP POLICY IF EXISTS "Users can update own profile details" ON public.profiles;
CREATE POLICY "Users can update own profile details"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid() AND status IN ('Pending', 'Verified'))
  WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "Admins can update any profile" ON public.profiles;
CREATE POLICY "Admins can update any profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (public.current_user_role() = 'admin' AND public.is_verified_user())
  WITH CHECK (public.current_user_role() = 'admin' AND public.is_verified_user());

-- MEDICINES (Verified wholesalers only for inventory mutations)
DROP POLICY IF EXISTS "Authenticated users can read catalog medicines" ON public.medicines;
CREATE POLICY "Authenticated users can read catalog medicines"
  ON public.medicines FOR SELECT
  TO authenticated
  USING (
    wholesaler_id = auth.uid()
    OR (public.current_user_role() = 'admin' AND public.is_verified_user())
    OR (
      public.current_user_status() IN ('Verified', 'Pending')
      AND EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = medicines.wholesaler_id
          AND p.role = 'wholesaler'
          AND p.status = 'Verified'
      )
    )
  );

DROP POLICY IF EXISTS "Wholesalers can insert own medicines" ON public.medicines;
CREATE POLICY "Wholesalers can insert own medicines"
  ON public.medicines FOR INSERT
  TO authenticated
  WITH CHECK (
    wholesaler_id = auth.uid()
    AND public.current_user_role() = 'wholesaler'
    AND public.is_verified_user()
  );

DROP POLICY IF EXISTS "Wholesalers can update own medicines" ON public.medicines;
CREATE POLICY "Wholesalers can update own medicines"
  ON public.medicines FOR UPDATE
  TO authenticated
  USING (
    wholesaler_id = auth.uid()
    AND public.current_user_role() = 'wholesaler'
    AND public.is_verified_user()
  )
  WITH CHECK (
    wholesaler_id = auth.uid()
    AND public.current_user_role() = 'wholesaler'
    AND public.is_verified_user()
  );

DROP POLICY IF EXISTS "Wholesalers can delete own medicines" ON public.medicines;
CREATE POLICY "Wholesalers can delete own medicines"
  ON public.medicines FOR DELETE
  TO authenticated
  USING (
    wholesaler_id = auth.uid()
    AND public.current_user_role() = 'wholesaler'
    AND public.is_verified_user()
  );

DROP POLICY IF EXISTS "Admins can manage all medicines" ON public.medicines;
CREATE POLICY "Admins can manage all medicines"
  ON public.medicines FOR ALL
  TO authenticated
  USING (public.current_user_role() = 'admin' AND public.is_verified_user())
  WITH CHECK (public.current_user_role() = 'admin' AND public.is_verified_user());

-- ORDERS (Direct client INSERT removed — orders MUST be created via place_order() RPC)
DROP POLICY IF EXISTS "Retailers can create own orders" ON public.orders;

DROP POLICY IF EXISTS "Order participants and admins can view orders" ON public.orders;
CREATE POLICY "Order participants and admins can view orders"
  ON public.orders FOR SELECT
  TO authenticated
  USING (
    retailer_id = auth.uid()
    OR wholesaler_id = auth.uid()
    OR (public.current_user_role() = 'admin' AND public.is_verified_user())
  );

DROP POLICY IF EXISTS "Wholesalers and admins can update order status" ON public.orders;
CREATE POLICY "Wholesalers and admins can update order status"
  ON public.orders FOR UPDATE
  TO authenticated
  USING (
    (wholesaler_id = auth.uid() AND public.current_user_role() = 'wholesaler' AND public.is_verified_user())
    OR (public.current_user_role() = 'admin' AND public.is_verified_user())
  )
  WITH CHECK (
    (wholesaler_id = auth.uid() AND public.current_user_role() = 'wholesaler' AND public.is_verified_user())
    OR (public.current_user_role() = 'admin' AND public.is_verified_user())
  );

-- ORDER ITEMS (Direct client INSERT removed — items MUST be created via place_order() RPC)
DROP POLICY IF EXISTS "Retailers can insert items for own orders" ON public.order_items;

DROP POLICY IF EXISTS "Order participants and admins can view order items" ON public.order_items;
CREATE POLICY "Order participants and admins can view order items"
  ON public.order_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_items.order_id
        AND (
          o.retailer_id = auth.uid()
          OR o.wholesaler_id = auth.uid()
          OR (public.current_user_role() = 'admin' AND public.is_verified_user())
        )
    )
  );

-- INVOICES (Created via trusted order acceptance trigger; payment confirmed via confirm_invoice_payment RPC)
DROP POLICY IF EXISTS "Wholesalers and admins can create invoices" ON public.invoices;
DROP POLICY IF EXISTS "Participants and admins can update invoice status" ON public.invoices;

DROP POLICY IF EXISTS "Invoice participants and admins can view invoices" ON public.invoices;
CREATE POLICY "Invoice participants and admins can view invoices"
  ON public.invoices FOR SELECT
  TO authenticated
  USING (
    retailer_id = auth.uid()
    OR wholesaler_id = auth.uid()
    OR (public.current_user_role() = 'admin' AND public.is_verified_user())
  );

DROP POLICY IF EXISTS "Admins can manage invoices" ON public.invoices;
CREATE POLICY "Admins can manage invoices"
  ON public.invoices FOR ALL
  TO authenticated
  USING (public.current_user_role() = 'admin' AND public.is_verified_user())
  WITH CHECK (public.current_user_role() = 'admin' AND public.is_verified_user());

-- VERIFICATION REQUESTS
DROP POLICY IF EXISTS "Users can view own verification requests" ON public.verification_requests;
CREATE POLICY "Users can view own verification requests"
  ON public.verification_requests FOR SELECT
  TO authenticated
  USING (
    profile_id = auth.uid()
    OR (public.current_user_role() = 'admin' AND public.is_verified_user())
  );

DROP POLICY IF EXISTS "Users can attach documents to own pending verification" ON public.verification_requests;
CREATE POLICY "Users can attach documents to own pending verification"
  ON public.verification_requests FOR UPDATE
  TO authenticated
  USING (profile_id = auth.uid() AND status = 'Pending')
  WITH CHECK (profile_id = auth.uid() AND status = 'Pending');

DROP POLICY IF EXISTS "Admins can manage verification requests" ON public.verification_requests;
CREATE POLICY "Admins can manage verification requests"
  ON public.verification_requests FOR UPDATE
  TO authenticated
  USING (public.current_user_role() = 'admin' AND public.is_verified_user())
  WITH CHECK (public.current_user_role() = 'admin' AND public.is_verified_user());

-- COMPLAINTS (Only Verified non-suspended users can raise complaints)
DROP POLICY IF EXISTS "Users can view related complaints or admin" ON public.complaints;
CREATE POLICY "Users can view related complaints or admin"
  ON public.complaints FOR SELECT
  TO authenticated
  USING (
    raised_by = auth.uid()
    OR against_id = auth.uid()
    OR (public.current_user_role() = 'admin' AND public.is_verified_user())
  );

DROP POLICY IF EXISTS "Authenticated users can file complaints" ON public.complaints;
CREATE POLICY "Authenticated users can file complaints"
  ON public.complaints FOR INSERT
  TO authenticated
  WITH CHECK (
    raised_by = auth.uid()
    AND public.is_verified_user()
  );

DROP POLICY IF EXISTS "Admins can update complaints" ON public.complaints;
CREATE POLICY "Admins can update complaints"
  ON public.complaints FOR UPDATE
  TO authenticated
  USING (public.current_user_role() = 'admin' AND public.is_verified_user())
  WITH CHECK (public.current_user_role() = 'admin' AND public.is_verified_user());

-- NOTIFICATIONS (Read own + mark read only; no client INSERT or DELETE)
DROP POLICY IF EXISTS "Users can manage own notifications" ON public.notifications;

DROP POLICY IF EXISTS "Users can view own notifications" ON public.notifications;
CREATE POLICY "Users can view own notifications"
  ON public.notifications FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can mark own notifications read" ON public.notifications;
CREATE POLICY "Users can mark own notifications read"
  ON public.notifications FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- AUDIT LOGS (Verified Admins SELECT only; no client INSERT/UPDATE/DELETE)
DROP POLICY IF EXISTS "Authenticated users can append own audit logs" ON public.audit_logs;

DROP POLICY IF EXISTS "Admins can view audit logs" ON public.audit_logs;
CREATE POLICY "Admins can view audit logs"
  ON public.audit_logs FOR SELECT
  TO authenticated
  USING (public.current_user_role() = 'admin' AND public.is_verified_user());

-- ============================================================================
-- 8. LEAST-PRIVILEGE GRANTS & FUNCTION EXECUTION PERMISSIONS
-- ============================================================================

-- Remove all anonymous access to public schema tables
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon;

-- Tighten authenticated table privileges to match RLS design
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.audit_logs FROM authenticated;
REVOKE INSERT, DELETE, TRUNCATE ON public.notifications FROM authenticated;
REVOKE INSERT, DELETE, TRUNCATE ON public.orders FROM authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.order_items FROM authenticated;
REVOKE INSERT, DELETE, TRUNCATE ON public.invoices FROM authenticated;
REVOKE INSERT, DELETE, TRUNCATE ON public.verification_requests FROM authenticated;
REVOKE INSERT, DELETE, TRUNCATE ON public.profiles FROM authenticated;

-- Restrict internal trigger/logging helpers so clients cannot call them directly
REVOKE ALL ON FUNCTION public.write_audit_log(UUID, TEXT, public.user_role, TEXT, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.create_notification(UUID, TEXT, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.prevent_profile_privilege_escalation() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.guard_order_update() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.handle_order_status_side_effects() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.guard_invoice_integrity() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.prevent_audit_log_mutation() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.guard_notification_update() FROM PUBLIC, anon, authenticated;

-- Grant execution on public RPCs and RLS helpers strictly to authenticated users
REVOKE ALL ON FUNCTION public.current_user_role() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.current_user_role() TO authenticated;

REVOKE ALL ON FUNCTION public.current_user_status() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.current_user_status() TO authenticated;

REVOKE ALL ON FUNCTION public.is_verified_user() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_verified_user() TO authenticated;

REVOKE ALL ON FUNCTION public.place_order(UUID, JSONB, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.place_order(UUID, JSONB, TEXT, TEXT) TO authenticated;

REVOKE ALL ON FUNCTION public.update_order_status(UUID, public.order_status) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.update_order_status(UUID, public.order_status) TO authenticated;

REVOKE ALL ON FUNCTION public.confirm_invoice_payment(UUID, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.confirm_invoice_payment(UUID, TEXT) TO authenticated;

REVOKE ALL ON FUNCTION public.review_verification_request(UUID, public.verification_status, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_verification_request(UUID, public.verification_status, TEXT) TO authenticated;

REVOKE ALL ON FUNCTION public.set_account_status(UUID, public.account_status) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_account_status(UUID, public.account_status) TO authenticated;

-- ============================================================================
-- 9. PRIVATE SUPABASE STORAGE BUCKET & POLICIES FOR VERIFICATION DOCUMENTS
-- ============================================================================
-- Path convention inside bucket 'verification-documents':
--   <auth.uid()>/<document_filename.pdf>

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'verification-documents',
  'verification-documents',
  FALSE,
  5242880,
  ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
SET public = FALSE,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "MediStock: owners and verified admins can view verification docs" ON storage.objects;
CREATE POLICY "MediStock: owners and verified admins can view verification docs"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'verification-documents'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR (public.current_user_role() = 'admin' AND public.is_verified_user())
    )
  );

DROP POLICY IF EXISTS "MediStock: business users can upload own verification docs" ON storage.objects;
CREATE POLICY "MediStock: business users can upload own verification docs"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'verification-documents'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND public.current_user_role() IN ('retailer', 'wholesaler')
    AND public.current_user_status() IN ('Pending', 'Verified')
  );

DROP POLICY IF EXISTS "MediStock: owners and verified admins can update verification docs" ON storage.objects;
CREATE POLICY "MediStock: owners and verified admins can update verification docs"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'verification-documents'
    AND (
      ((storage.foldername(name))[1] = auth.uid()::text AND public.current_user_status() = 'Pending')
      OR (public.current_user_role() = 'admin' AND public.is_verified_user())
    )
  )
  WITH CHECK (
    bucket_id = 'verification-documents'
    AND (
      ((storage.foldername(name))[1] = auth.uid()::text AND public.current_user_status() = 'Pending')
      OR (public.current_user_role() = 'admin' AND public.is_verified_user())
    )
  );

DROP POLICY IF EXISTS "MediStock: owners and verified admins can delete verification docs" ON storage.objects;
CREATE POLICY "MediStock: owners and verified admins can delete verification docs"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'verification-documents'
    AND (
      ((storage.foldername(name))[1] = auth.uid()::text AND public.current_user_status() = 'Pending')
      OR (public.current_user_role() = 'admin' AND public.is_verified_user())
    )
  );
