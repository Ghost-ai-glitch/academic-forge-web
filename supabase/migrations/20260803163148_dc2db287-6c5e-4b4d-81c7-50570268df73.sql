CREATE POLICY "Admins upload materials" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'materials' AND public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins update materials" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'materials' AND public.has_role(auth.uid(),'admin'))
  WITH CHECK (bucket_id = 'materials' AND public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins delete materials" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'materials' AND public.has_role(auth.uid(),'admin'));
CREATE POLICY "Subscribed students read materials files" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'materials' AND (public.has_active_access(auth.uid()) OR public.has_role(auth.uid(),'admin')));