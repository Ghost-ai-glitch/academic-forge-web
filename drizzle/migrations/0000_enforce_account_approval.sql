CREATE OR REPLACE FUNCTION public.guard_profile_approval()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status
     AND NOT public.has_role(auth.uid(), 'admin'::public.app_role)
     AND COALESCE(auth.role(), '') <> 'service_role' THEN
    RAISE EXCEPTION 'Only administrators can change account approval status' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.guard_profile_approval() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER guard_profile_approval BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.guard_profile_approval();
DROP POLICY "Authenticated read announcements" ON public.announcements;
CREATE POLICY "Approved accounts read announcements" ON public.announcements
FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role) OR EXISTS (
  SELECT 1 FROM public.profiles WHERE id = auth.uid() AND status = 'active'
));