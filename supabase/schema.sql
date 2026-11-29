
-- EcoLoop Supabase Database Schema & Setup
-- Run this complete file in Supabase SQL Editor

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. User Profiles Table (Linked to auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('Customer', 'Recycler', 'Admin')) DEFAULT 'Customer',
  organization TEXT,
  phone TEXT,
  requested_role TEXT CHECK (requested_role IN ('Customer', 'Recycler')),
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW())
);

-- Ensure existing databases receive the requested_role column
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS requested_role TEXT
CHECK (requested_role IN ('Customer', 'Recycler'));

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
DROP POLICY IF EXISTS "Public profiles are viewable by authenticated users" ON public.profiles;
CREATE POLICY "Public profiles are viewable by authenticated users"
ON public.profiles FOR SELECT
TO authenticated
USING (true);

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile"
ON public.profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id);

-- 3. Secure Automatic Profile Creation on auth.users Sign Up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (
    id,
    email,
    full_name,
    role,
    organization,
    requested_role
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(
      NEW.raw_user_meta_data->>'full_name',
      split_part(NEW.email, '@', 1)
    ),
    'Customer',
    NEW.raw_user_meta_data->>'organization',
    CASE
      WHEN NEW.raw_user_meta_data->>'requested_role' = 'Recycler'
      THEN 'Recycler'
      ELSE 'Customer'
    END
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();

-- 4. Prevent users from changing their own account role
CREATE OR REPLACE FUNCTION public.prevent_self_role_change()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF auth.uid() IS NOT NULL
     AND NEW.role IS DISTINCT FROM OLD.role THEN
    RAISE EXCEPTION 'You cannot change your own account role.';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_profile_role ON public.profiles;

CREATE TRIGGER protect_profile_role
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.prevent_self_role_change();

-- 5. Pickups Table
CREATE TABLE IF NOT EXISTS public.pickups (
  id TEXT PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  item_name TEXT NOT NULL,
  category TEXT NOT NULL,
  brand_model TEXT DEFAULT 'Unspecified Model',
  condition TEXT NOT NULL,
  quantity INTEGER DEFAULT 1,
  estimated_weight TEXT DEFAULT 'Not specified',
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  pincode TEXT NOT NULL,
  preferred_date DATE NOT NULL,
  time_slot TEXT NOT NULL,
  instructions TEXT DEFAULT 'None provided',
  status TEXT NOT NULL CHECK (status IN ('Requested', 'Scheduled', 'Collected', 'Verified', 'Cancelled')) DEFAULT 'Requested',
  recycler_name TEXT DEFAULT 'Pending Recycler Assignment',
  recycler_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  can_cancel BOOLEAN DEFAULT TRUE,
  certificate_id TEXT,
  notes TEXT DEFAULT 'Recorded in system.',
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW())
);

ALTER TABLE public.pickups ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own pickups or recyclers/admins view all" ON public.pickups;
CREATE POLICY "Users can read own pickups or recyclers/admins view all"
ON public.pickups FOR SELECT
TO authenticated
USING (
  auth.uid() = user_id
  OR EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role IN ('Recycler', 'Admin')
  )
);

DROP POLICY IF EXISTS "Authenticated users can create pickups" ON public.pickups;
CREATE POLICY "Authenticated users can create pickups"
ON public.pickups FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

DROP POLICY IF EXISTS "Users update own pending pickups or recyclers/admins manage" ON public.pickups;
CREATE POLICY "Users update own pending pickups or recyclers/admins manage"
ON public.pickups FOR UPDATE
TO authenticated
USING (
  auth.uid() = user_id
  OR EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role IN ('Recycler', 'Admin')
  )
);

-- 6. Salvaged Components (Marketplace) Table
CREATE TABLE IF NOT EXISTS public.components (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL,
  price_in_paise INTEGER NOT NULL,
  original_price NUMERIC(10, 2),
  condition TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  tested BOOLEAN DEFAULT TRUE,
  warranty TEXT DEFAULT '30-Day Testing Replacement',
  seller_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  seller_name TEXT NOT NULL,
  seller_type TEXT DEFAULT 'Authorized Recycler',
  image TEXT NOT NULL,
  specs JSONB DEFAULT '{}'::jsonb,
  salvaged_from TEXT,
  testing_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW())
);

ALTER TABLE public.components ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone authenticated can view components" ON public.components;
CREATE POLICY "Anyone authenticated can view components"
ON public.components FOR SELECT
TO authenticated, anon
USING (true);

DROP POLICY IF EXISTS "Recyclers and Admins can insert components" ON public.components;
CREATE POLICY "Recyclers and Admins can insert components"
ON public.components FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role IN ('Recycler', 'Admin')
  )
);

DROP POLICY IF EXISTS "Recyclers and Admins can update components" ON public.components;
CREATE POLICY "Recyclers and Admins can update components"
ON public.components FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role IN ('Recycler', 'Admin')
  )
);

-- 7. Orders & Order Items
CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  tracking_number TEXT UNIQUE NOT NULL,
  total_amount NUMERIC(10, 2) NOT NULL,
  shipping_address JSONB NOT NULL,
  payment_method TEXT DEFAULT 'Demo UPI / Razorpay Test Mode',
  payment_status TEXT DEFAULT 'Paid',
  status TEXT DEFAULT 'Processing' CHECK (status IN ('Processing', 'Dispatched', 'Delivered', 'Cancelled')),
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW())
);

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own orders, admins view all" ON public.orders;
CREATE POLICY "Users can view own orders, admins view all"
ON public.orders FOR SELECT
TO authenticated
USING (
  auth.uid() = user_id
  OR EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'Admin'
  )
);

DROP POLICY IF EXISTS "Users can insert own orders" ON public.orders;
CREATE POLICY "Users can insert own orders"
ON public.orders FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id TEXT REFERENCES public.orders(id) ON DELETE CASCADE,
  component_id TEXT REFERENCES public.components(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  price NUMERIC(10, 2) NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW())
);

ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users view own order items" ON public.order_items;
CREATE POLICY "Users view own order items"
ON public.order_items FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.orders
    WHERE orders.id = order_items.order_id
    AND (
      orders.user_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM public.profiles
        WHERE profiles.id = auth.uid()
        AND profiles.role = 'Admin'
      )
    )
  )
);

DROP POLICY IF EXISTS "Users insert order items" ON public.order_items;
CREATE POLICY "Users insert order items"
ON public.order_items FOR INSERT
TO authenticated
WITH CHECK (true);

-- 8. Certificates Table
CREATE TABLE IF NOT EXISTS public.certificates (
  id TEXT PRIMARY KEY,
  pickup_id TEXT REFERENCES public.pickups(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  item_name TEXT NOT NULL,
  category TEXT NOT NULL,
  serial_number TEXT NOT NULL,
  sanitization_method TEXT DEFAULT 'NIST SP 800-88 Compliant Sanitization',
  recycler_name TEXT NOT NULL,
  recycler_license TEXT DEFAULT 'KSPCB/E-WASTE/2026/AUTH-088',
  disposal_outcome TEXT DEFAULT 'Secondary Material Reclamation & Component Salvaging',
  issue_date DATE DEFAULT CURRENT_DATE,
  status TEXT DEFAULT 'Verified & Issued',
  materials_recovered JSONB DEFAULT '[]'::jsonb,
  carbon_offset_estimate TEXT,
  energy_saved_estimate TEXT,
  signatory JSONB DEFAULT '{}'::jsonb,
  verification_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc', NOW())
);

ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Certificates viewable by authenticated or anon" ON public.certificates;
DROP POLICY IF EXISTS "Users view own certificates; recyclers and admins view all" ON public.certificates;

CREATE POLICY "Users view own certificates; recyclers and admins view all"
ON public.certificates FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.pickups p
    WHERE p.id = certificates.pickup_id
    AND p.user_id = auth.uid()
  )
  OR EXISTS (
    SELECT 1
    FROM public.profiles pr
    WHERE pr.id = auth.uid()
    AND pr.role IN ('Recycler', 'Admin')
  )
);

DROP POLICY IF EXISTS "Recyclers and Admins can create certificates" ON public.certificates;
DROP POLICY IF EXISTS "Assigned recyclers and admins can create certificates" ON public.certificates;

CREATE POLICY "Assigned recyclers and admins can create certificates"
ON public.certificates FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.pickups p
    WHERE p.id = certificates.pickup_id
    AND p.status = 'Verified'
    AND (
      p.recycler_id = auth.uid()
      OR EXISTS (
        SELECT 1
        FROM public.profiles pr
        WHERE pr.id = auth.uid()
        AND pr.role = 'Admin'
      )
    )
  )
);

-- 9. Seed Initial Sample Components
INSERT INTO public.components (id, name, category, price, price_in_paise, original_price, condition, quantity, tested, warranty, seller_name, seller_type, image, specs, salvaged_from, testing_notes)
VALUES
(
  'COMP-001',
  'Crucial 8GB DDR4 2666MHz SODIMM Laptop RAM',
  'RAM',
  1199,
  119900,
  2499,
  'Refurbished - Like New',
  6,
  true,
  '60-Day Testing Replacement',
  'GreenTech E-Waste Processors',
  'KSPCB Authorized Unit #04',
  '/images/ram.svg',
  '{"Capacity": "8 GB", "Type": "DDR4 SODIMM", "Speed": "2666 MHz", "Form Factor": "260-Pin Laptop", "Voltage": "1.2V"}'::jsonb,
  'Salvaged from decommissioned Dell Latitude corporate lease returns',
  'Passed 4 full passes of MemTest86+ with 0 single-bit or multi-bit errors. Gold contacts cleaned with isopropyl 99%.'
),
(
  'COMP-002',
  'Brushless 5V 0.5A DC Laptop Blower Fan',
  'Cooling Fans',
  349,
  34900,
  799,
  'Refurbished - Good',
  12,
  true,
  '30-Day Testing Replacement',
  'EcoCircuits Recovery Lab',
  'Authorized E-Waste Dismantler',
  '/images/fan.svg',
  '{"Rated Voltage": "5V DC", "Current": "0.5A", "Connector": "4-pin PWM with tachometer", "Bearing Type": "Hydro Dynamic Bearing (HDB)"}'::jsonb,
  'Extracted from undamaged HP Pavilion chassis during metal separation',
  'Rotational RPM verified using laser tachometer. Cleaned ultrasonic bath, dynamic bearing lubricated.'
),
(
  'COMP-003',
  'Dual-Pipe Sintered Copper Heatpipe Assembly',
  'Heatsinks',
  499,
  49900,
  1299,
  'Refurbished - Like New',
  4,
  true,
  '30-Day Testing Replacement',
  'GreenTech E-Waste Processors',
  'KSPCB Authorized Unit #04',
  '/images/heatsink.svg',
  '{"Core Material": "Oxygen-free Copper (99.9% purity)", "Pipe Diameter": "6mm sintered dual wick", "Fins": "Aluminum micro-fin stack"}'::jsonb,
  'Salvaged from decommissioned Lenovo ThinkPads',
  'Thermal conductivity tested under 65W resistive load. Contact plates polished flat.'
),
(
  'COMP-004',
  '15.6-inch FHD (1920x1080) 30-Pin eDP Slim IPS Panel',
  'Displays',
  2499,
  249900,
  5500,
  'Refurbished - Good',
  3,
  true,
  '45-Day Testing Replacement',
  'Apex Reverse Logistics',
  'Authorized Electronics Refurbisher',
  '/images/display.svg',
  '{"Resolution": "1920 x 1080 (FHD)", "Panel Technology": "IPS Anti-Glare Matte", "Interface": "30-pin eDP bottom-right", "Brightness": "250 nits"}'::jsonb,
  'Reclaimed from intact Acer Aspire notebook with motherboard failure',
  '0 dead pixels verified across red, green, blue, black, and white test screens. Backlight uniform with zero pressure marks.'
),
(
  'COMP-005',
  'Genuine Panasonic NCR18650B 3400mAh Li-ion Cell (Tested)',
  'Batteries',
  249,
  24900,
  550,
  'Refurbished - Fair',
  18,
  true,
  '14-Day Testing Replacement',
  'GreenTech E-Waste Processors',
  'KSPCB Authorized Unit #04',
  '/images/battery.svg',
  '{"Nominal Voltage": "3.7V (Full charge: 4.2V)", "Rated Capacity": "3400 mAh", "Tested Remaining Health": "> 84% original capacity", "Internal Resistance": "34 mOhm"}'::jsonb,
  'Carefully harvested from unswollen OEM laptop battery packs',
  'Capacity measured via 500mA discharge cycle on Opus BT-C3100 analyzer. Terminals cleaned; PVC wrap replaced.'
),
(
  'COMP-006',
  'High-Grade FR-4 Multi-Layer Motherboard Scrap for SMD Salvage',
  'PCBs',
  199,
  19900,
  450,
  'Salvage / Scrap Grade',
  9,
  false,
  'Sold As-Is for Hobbyist & Component Harvesting',
  'Karnataka E-Waste Processing Center',
  'Authorized Dismantling Facility',
  '/images/pcb.svg',
  '{"Substrate": "FR-4 Glass Epoxy (RoHS compliant)", "Salvageable ICs": "MOSFETs, voltage regulators, ceramic caps, inductor coils", "Precious Content": "Gold-plated trace fingers, tin-lead-free solder"}'::jsonb,
  'Desktop ATX motherboards rejected from refurbishment testing',
  'Untested board sold for parts harvesting, chip desoldering practice, or educational microcontroller labs.'
)
ON CONFLICT (id) DO NOTHING;
