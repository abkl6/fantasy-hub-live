DROP POLICY IF EXISTS "Signed-in users can read value history" ON public.trade_value_history;
DROP POLICY IF EXISTS "Signed-in users can read age curves" ON public.age_curves;
DROP POLICY IF EXISTS "Signed-in users can read trajectory log" ON public.trajectory_log;
DROP POLICY IF EXISTS "Signed-in users can read production history" ON public.player_production_seasons;
CREATE POLICY "Admins read value history" ON public.trade_value_history FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins read age curves" ON public.age_curves FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins read trajectory log" ON public.trajectory_log FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins read production history" ON public.player_production_seasons FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));