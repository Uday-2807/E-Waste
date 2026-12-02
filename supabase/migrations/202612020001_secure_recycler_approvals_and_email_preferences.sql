-- Apply manually in Supabase after reviewing. This migration is not run by the app.
BEGIN;

CREATE TABLE IF NOT EXISTS public.recycler_applications (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  facility_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending'
    CHECK (status IN ('Pending', 'Approved', 'Rejected')),
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS recycler_applications_pending_idx
  ON public.recycler_applications (submitted_at)
  WHERE status = 'Pending';

ALTER TABLE public.recycler_applications ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.recycler_applications TO authenticated;

DROP POLICY IF EXISTS "Applicants and admins view recycler applications" ON public.recycler_applications;
CREATE POLICY "Applicants and admins view recycler applications"
  ON public.recycler_applications FOR SELECT TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = (SELECT auth.uid()) AND p.role = 'Admin'
    )
  );

-- No client INSERT/UPDATE/DELETE policies are granted. Applications are created by
-- the auth trigger and reviewed only by the checked SECURITY DEFINER RPC below.

CREATE OR REPLACE FUNCTION public.create_recycler_application()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  requested TEXT;
  facility TEXT;
BEGIN
  requested := NEW.raw_user_meta_data->>'requested_role';
  facility := NULLIF(trim(COALESCE(NEW.raw_user_meta_data->>'organization', '')), '');

  IF requested = 'Recycler' AND facility IS NOT NULL THEN
    INSERT INTO public.recycler_applications (user_id, facility_name)
    VALUES (NEW.id, facility)
    ON CONFLICT (user_id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_recycler_application ON auth.users;
CREATE TRIGGER on_auth_user_recycler_application
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.create_recycler_application();

-- Backfill valid pending requests created before this migration.
INSERT INTO public.recycler_applications (user_id, facility_name)
SELECT p.id, COALESCE(NULLIF(trim(p.organization), ''), 'Facility name not provided')
FROM public.profiles p
WHERE p.requested_role = 'Recycler'
  AND p.role <> 'Recycler'
ON CONFLICT (user_id) DO NOTHING;

-- The existing guard blocked every role change, including an Admin's change to
-- another user's role. Restrict it to self changes; the RLS policy plus RPC below
-- still governs who can change another account.
CREATE OR REPLACE FUNCTION public.prevent_self_role_change()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF auth.uid() = OLD.id AND NEW.role IS DISTINCT FROM OLD.role THEN
    RAISE EXCEPTION 'You cannot change your own account role.';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TABLE IF NOT EXISTS public.admin_notification_preferences (
  admin_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  login_notifications_enabled BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.admin_notification_preferences ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON public.admin_notification_preferences TO authenticated;

DROP POLICY IF EXISTS "Admins read own email preferences" ON public.admin_notification_preferences;
CREATE POLICY "Admins read own email preferences"
  ON public.admin_notification_preferences FOR SELECT TO authenticated
  USING (
    admin_id = (SELECT auth.uid())
    AND EXISTS (SELECT 1 FROM public.profiles p
                WHERE p.id = (SELECT auth.uid()) AND p.role = 'Admin')
  );

DROP POLICY IF EXISTS "Admins insert own email preferences" ON public.admin_notification_preferences;
CREATE POLICY "Admins insert own email preferences"
  ON public.admin_notification_preferences FOR INSERT TO authenticated
  WITH CHECK (
    admin_id = (SELECT auth.uid())
    AND EXISTS (SELECT 1 FROM public.profiles p
                WHERE p.id = (SELECT auth.uid()) AND p.role = 'Admin')
  );

DROP POLICY IF EXISTS "Admins update own email preferences" ON public.admin_notification_preferences;
CREATE POLICY "Admins update own email preferences"
  ON public.admin_notification_preferences FOR UPDATE TO authenticated
  USING (
    admin_id = (SELECT auth.uid())
    AND EXISTS (SELECT 1 FROM public.profiles p
                WHERE p.id = (SELECT auth.uid()) AND p.role = 'Admin')
  )
  WITH CHECK (
    admin_id = (SELECT auth.uid())
    AND EXISTS (SELECT 1 FROM public.profiles p
                WHERE p.id = (SELECT auth.uid()) AND p.role = 'Admin')
  );

CREATE OR REPLACE FUNCTION public.review_recycler_application(
  p_user_id UUID,
  p_approved BOOLEAN
)
RETURNS public.recycler_applications
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  caller_role TEXT;
  reviewed public.recycler_applications;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required.' USING ERRCODE = '42501';
  END IF;
  IF p_user_id IS NULL OR p_approved IS NULL THEN
    RAISE EXCEPTION 'A user and approval decision are required.';
  END IF;

  SELECT role INTO caller_role FROM public.profiles WHERE id = auth.uid();
  IF caller_role IS DISTINCT FROM 'Admin' THEN
    RAISE EXCEPTION 'Admin access required.' USING ERRCODE = '42501';
  END IF;

  UPDATE public.recycler_applications
  SET status = CASE WHEN p_approved THEN 'Approved' ELSE 'Rejected' END,
      reviewed_at = now(),
      reviewed_by = auth.uid()
  WHERE user_id = p_user_id AND status = 'Pending'
  RETURNING * INTO reviewed;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Pending recycler application not found.';
  END IF;

  UPDATE public.profiles
  SET role = CASE WHEN p_approved THEN 'Recycler' ELSE 'Customer' END
  WHERE id = p_user_id;

  RETURN reviewed;
END;
$$;

REVOKE ALL ON FUNCTION public.review_recycler_application(UUID, BOOLEAN) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_recycler_application(UUID, BOOLEAN) TO authenticated;

COMMIT;
