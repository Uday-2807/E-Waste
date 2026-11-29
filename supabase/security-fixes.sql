BEGIN;

-- 1. Add requested_role column
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS requested_role TEXT
CHECK (requested_role IN ('Customer', 'Recycler'));

-- 2. Secure signup: new accounts always start as Customer
-- Recycler access is stored as a request, not granted automatically.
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
    ON CONFLICT (id) DO UPDATE
    SET
        full_name = EXCLUDED.full_name,
        organization = EXCLUDED.organization,
        requested_role = EXCLUDED.requested_role,
        updated_at = NOW();

    RETURN NEW;
END;
$$;

-- 3. Recreate signup trigger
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

-- 5. Remove public certificate visibility
DROP POLICY IF EXISTS
"Certificates viewable by authenticated or anon"
ON public.certificates;

DROP POLICY IF EXISTS
"Users view own certificates; recyclers and admins view all"
ON public.certificates;

-- Customers can view only their own certificates.
-- Recyclers and admins can view all certificates.
CREATE POLICY
"Users view own certificates; recyclers and admins view all"
ON public.certificates
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.pickups p
        WHERE p.id = certificates.pickup_id
          AND p.user_id = auth.uid()
    )
    OR
    EXISTS (
        SELECT 1
        FROM public.profiles pr
        WHERE pr.id = auth.uid()
          AND pr.role IN ('Recycler', 'Admin')
    )
);

-- 6. Restrict certificate creation
DROP POLICY IF EXISTS
"Recyclers and Admins can create certificates"
ON public.certificates;

DROP POLICY IF EXISTS
"Assigned recyclers and admins can create certificates"
ON public.certificates;

CREATE POLICY
"Assigned recyclers and admins can create certificates"
ON public.certificates
FOR INSERT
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

COMMIT;