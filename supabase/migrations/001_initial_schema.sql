-- MediStock PostgreSQL Schema, Role Enforcement, and Row Level Security (RLS)
-- Execute this file in the Supabase SQL Editor (Project -> SQL Editor -> New Query).

-- 1. Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Custom Enums
DO $$ BEGIN
  CREATE TYPE public.user_role AS ENUM ('retailer', 'wholesaler', 'admin');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.account_status AS ENUM ('Pending', 'Verified', 'Suspended', 'Rejected');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.order_status AS ENUM ('Pending', 'Accepted', 'Processing', 'Completed', 'Rejected');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.invoice_status AS ENUM ('Pending', 'Paid', 'Due');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.verification_status AS ENUM ('Pending', 'Approved', 'Rejected');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.complaint_status AS ENUM ('Open', 'Under Review', 'Resolved');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- 3. Core Tables & Relationships

-- Profiles (1-to-1 with auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  role public.user_role NOT NULL DEFAULT 'retailer',
  full_name TEXT NOT NULL,
  business_name TEXT NOT NULL,
  phone TEXT DEFAULT '',
  location TEXT DEFAULT '',
  address TEXT DEFAULT '',
  license_no TEXT DEFAULT '',
  gstin TEXT DEFAULT '',
  status public.account_status NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Medicines (owned by a wholesaler profile)
CREATE TABLE IF NOT EXISTS public.medicines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wholesaler_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  brand TEXT NOT NULL,
  generic_name TEXT NOT NULL,
  salt_composition TEXT NOT NULL,
  category TEXT NOT NULL,
  strength TEXT NOT NULL,
  dosage_form TEXT NOT NULL,
  pack_size TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  moq INTEGER NOT NULL DEFAULT 1 CHECK (moq >= 1),
  reorder_level INTEGER NOT NULL DEFAULT 50 CHECK (reorder_level >= 0),
  batch_no TEXT DEFAULT '',
  expiry_date TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Orders (Retailer -> Wholesaler)
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code TEXT NOT NULL UNIQUE,
  retailer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  wholesaler_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  status public.order_status NOT NULL DEFAULT 'Pending',
  total_amount NUMERIC(12, 2) NOT NULL CHECK (total_amount >= 0),
  payment_terms TEXT NOT NULL DEFAULT 'Net 15 Days',
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Order Line Items (belongs to Order + Medicine)
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  medicine_id UUID REFERENCES public.medicines(id) ON DELETE SET NULL,
  medicine_name TEXT NOT NULL,
  strength TEXT NOT NULL,
  qty INTEGER NOT NULL CHECK (qty >= 1),
  unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
  line_total NUMERIC(12, 2) NOT NULL CHECK (line_total >= 0)
);

-- Invoices (1-to-1 / many-to-1 with Orders)
CREATE TABLE IF NOT EXISTS public.invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number TEXT NOT NULL UNIQUE,
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  retailer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  wholesaler_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  subtotal NUMERIC(12, 2) NOT NULL CHECK (subtotal >= 0),
  gst_amount NUMERIC(12, 2) NOT NULL CHECK (gst_amount >= 0),
  total_amount NUMERIC(12, 2) NOT NULL CHECK (total_amount >= 0),
  status public.invoice_status NOT NULL DEFAULT 'Pending',
  issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date DATE NOT NULL DEFAULT (CURRENT_DATE + INTERVAL '15 days'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Verification Requests (KYC / Drug License review)
CREATE TABLE IF NOT EXISTS public.verification_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  documents JSONB NOT NULL DEFAULT '[]'::jsonb,
  status public.verification_status NOT NULL DEFAULT 'Pending',
  reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ
);

-- Complaints / Compliance Tickets
CREATE TABLE IF NOT EXISTS public.complaints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_code TEXT NOT NULL UNIQUE,
  raised_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  against_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  subject TEXT NOT NULL,
  category TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'Medium',
  description TEXT NOT NULL,
  status public.complaint_status NOT NULL DEFAULT 'Open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Notifications (per user)
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info',
  read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Audit Logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_name TEXT NOT NULL,
  actor_role public.user_role NOT NULL,
  action TEXT NOT NULL,
  target TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Success',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Helpful Indexes
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_medicines_wholesaler ON public.medicines(wholesaler_id);
CREATE INDEX IF NOT EXISTS idx_orders_retailer ON public.orders(retailer_id);
CREATE INDEX IF NOT EXISTS idx_orders_wholesaler ON public.orders(wholesaler_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id);

-- 4. Security Helper Functions

-- Safe role lookup without recursive RLS checks
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- Updated-at timestamp trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- Signup trigger: creates profile securely & blocks self-assigned 'admin' role
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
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

  RETURN NEW;
END;
$$;

-- Prevent non-admins from changing their own role or verification status
CREATE OR REPLACE FUNCTION public.prevent_profile_privilege_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.current_user_role() IS DISTINCT FROM 'admin' THEN
    IF NEW.role IS DISTINCT FROM OLD.role THEN
      RAISE EXCEPTION 'Only administrators can change user roles.';
    END IF;
    IF NEW.status IS DISTINCT FROM OLD.status THEN
      RAISE EXCEPTION 'Only administrators can change account verification status.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_profiles_no_escalation ON public.profiles;
CREATE TRIGGER trg_profiles_no_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_profile_privilege_escalation();

DROP TRIGGER IF EXISTS trg_medicines_updated_at ON public.medicines;
CREATE TRIGGER trg_medicines_updated_at
  BEFORE UPDATE ON public.medicines
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_orders_updated_at ON public.orders;
CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_complaints_updated_at ON public.complaints;
CREATE TRIGGER trg_complaints_updated_at
  BEFORE UPDATE ON public.complaints
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. Enable Row Level Security (RLS) on ALL tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medicines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- 6. Row Level Security Policies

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
  USING (role = 'wholesaler' AND status = 'Verified');

DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (public.current_user_role() = 'admin');

DROP POLICY IF EXISTS "Users can update own profile details" ON public.profiles;
CREATE POLICY "Users can update own profile details"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "Admins can update any profile" ON public.profiles;
CREATE POLICY "Admins can update any profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (public.current_user_role() = 'admin')
  WITH CHECK (public.current_user_role() = 'admin');

-- MEDICINES
DROP POLICY IF EXISTS "Authenticated users can read catalog medicines" ON public.medicines;
CREATE POLICY "Authenticated users can read catalog medicines"
  ON public.medicines FOR SELECT
  TO authenticated
  USING (
    wholesaler_id = auth.uid()
    OR public.current_user_role() = 'admin'
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = medicines.wholesaler_id AND p.role = 'wholesaler' AND p.status = 'Verified'
    )
  );

DROP POLICY IF EXISTS "Wholesalers can insert own medicines" ON public.medicines;
CREATE POLICY "Wholesalers can insert own medicines"
  ON public.medicines FOR INSERT
  TO authenticated
  WITH CHECK (
    wholesaler_id = auth.uid()
    AND public.current_user_role() = 'wholesaler'
  );

DROP POLICY IF EXISTS "Wholesalers can update own medicines" ON public.medicines;
CREATE POLICY "Wholesalers can update own medicines"
  ON public.medicines FOR UPDATE
  TO authenticated
  USING (wholesaler_id = auth.uid() AND public.current_user_role() = 'wholesaler')
  WITH CHECK (wholesaler_id = auth.uid() AND public.current_user_role() = 'wholesaler');

DROP POLICY IF EXISTS "Wholesalers can delete own medicines" ON public.medicines;
CREATE POLICY "Wholesalers can delete own medicines"
  ON public.medicines FOR DELETE
  TO authenticated
  USING (wholesaler_id = auth.uid() AND public.current_user_role() = 'wholesaler');

DROP POLICY IF EXISTS "Admins can manage all medicines" ON public.medicines;
CREATE POLICY "Admins can manage all medicines"
  ON public.medicines FOR ALL
  TO authenticated
  USING (public.current_user_role() = 'admin')
  WITH CHECK (public.current_user_role() = 'admin');

-- ORDERS
DROP POLICY IF EXISTS "Order participants and admins can view orders" ON public.orders;
CREATE POLICY "Order participants and admins can view orders"
  ON public.orders FOR SELECT
  TO authenticated
  USING (
    retailer_id = auth.uid()
    OR wholesaler_id = auth.uid()
    OR public.current_user_role() = 'admin'
  );

DROP POLICY IF EXISTS "Retailers can create own orders" ON public.orders;
CREATE POLICY "Retailers can create own orders"
  ON public.orders FOR INSERT
  TO authenticated
  WITH CHECK (
    retailer_id = auth.uid()
    AND public.current_user_role() = 'retailer'
  );

DROP POLICY IF EXISTS "Wholesalers and admins can update order status" ON public.orders;
CREATE POLICY "Wholesalers and admins can update order status"
  ON public.orders FOR UPDATE
  TO authenticated
  USING (
    (wholesaler_id = auth.uid() AND public.current_user_role() = 'wholesaler')
    OR public.current_user_role() = 'admin'
  )
  WITH CHECK (
    (wholesaler_id = auth.uid() AND public.current_user_role() = 'wholesaler')
    OR public.current_user_role() = 'admin'
  );

-- ORDER ITEMS
DROP POLICY IF EXISTS "Order participants and admins can view order items" ON public.order_items;
CREATE POLICY "Order participants and admins can view order items"
  ON public.order_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_items.order_id
        AND (o.retailer_id = auth.uid() OR o.wholesaler_id = auth.uid() OR public.current_user_role() = 'admin')
    )
  );

DROP POLICY IF EXISTS "Retailers can insert items for own orders" ON public.order_items;
CREATE POLICY "Retailers can insert items for own orders"
  ON public.order_items FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_items.order_id
        AND o.retailer_id = auth.uid()
        AND public.current_user_role() = 'retailer'
    )
  );

-- INVOICES
DROP POLICY IF EXISTS "Invoice participants and admins can view invoices" ON public.invoices;
CREATE POLICY "Invoice participants and admins can view invoices"
  ON public.invoices FOR SELECT
  TO authenticated
  USING (
    retailer_id = auth.uid()
    OR wholesaler_id = auth.uid()
    OR public.current_user_role() = 'admin'
  );

DROP POLICY IF EXISTS "Wholesalers and admins can create invoices" ON public.invoices;
CREATE POLICY "Wholesalers and admins can create invoices"
  ON public.invoices FOR INSERT
  TO authenticated
  WITH CHECK (
    (wholesaler_id = auth.uid() AND public.current_user_role() = 'wholesaler')
    OR public.current_user_role() = 'admin'
  );

DROP POLICY IF EXISTS "Participants and admins can update invoice status" ON public.invoices;
CREATE POLICY "Participants and admins can update invoice status"
  ON public.invoices FOR UPDATE
  TO authenticated
  USING (
    retailer_id = auth.uid()
    OR wholesaler_id = auth.uid()
    OR public.current_user_role() = 'admin'
  )
  WITH CHECK (
    retailer_id = auth.uid()
    OR wholesaler_id = auth.uid()
    OR public.current_user_role() = 'admin'
  );

-- VERIFICATION REQUESTS
DROP POLICY IF EXISTS "Users can view own verification requests" ON public.verification_requests;
CREATE POLICY "Users can view own verification requests"
  ON public.verification_requests FOR SELECT
  TO authenticated
  USING (profile_id = auth.uid() OR public.current_user_role() = 'admin');

DROP POLICY IF EXISTS "Admins can manage verification requests" ON public.verification_requests;
CREATE POLICY "Admins can manage verification requests"
  ON public.verification_requests FOR UPDATE
  TO authenticated
  USING (public.current_user_role() = 'admin')
  WITH CHECK (public.current_user_role() = 'admin');

-- COMPLAINTS
DROP POLICY IF EXISTS "Users can view related complaints or admin" ON public.complaints;
CREATE POLICY "Users can view related complaints or admin"
  ON public.complaints FOR SELECT
  TO authenticated
  USING (
    raised_by = auth.uid()
    OR against_id = auth.uid()
    OR public.current_user_role() = 'admin'
  );

DROP POLICY IF EXISTS "Authenticated users can file complaints" ON public.complaints;
CREATE POLICY "Authenticated users can file complaints"
  ON public.complaints FOR INSERT
  TO authenticated
  WITH CHECK (raised_by = auth.uid());

DROP POLICY IF EXISTS "Admins can update complaints" ON public.complaints;
CREATE POLICY "Admins can update complaints"
  ON public.complaints FOR UPDATE
  TO authenticated
  USING (public.current_user_role() = 'admin')
  WITH CHECK (public.current_user_role() = 'admin');

-- NOTIFICATIONS
DROP POLICY IF EXISTS "Users can manage own notifications" ON public.notifications;
CREATE POLICY "Users can manage own notifications"
  ON public.notifications FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- AUDIT LOGS
DROP POLICY IF EXISTS "Admins can view audit logs" ON public.audit_logs;
CREATE POLICY "Admins can view audit logs"
  ON public.audit_logs FOR SELECT
  TO authenticated
  USING (public.current_user_role() = 'admin');

DROP POLICY IF EXISTS "Authenticated users can append own audit logs" ON public.audit_logs;
CREATE POLICY "Authenticated users can append own audit logs"
  ON public.audit_logs FOR INSERT
  TO authenticated
  WITH CHECK (actor_id = auth.uid());
