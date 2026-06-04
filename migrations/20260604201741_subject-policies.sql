-- Fix: current_teacher_id() needs SECURITY DEFINER to bypass RLS on teacher table
-- Without it, the function runs as the requesting user and RLS on teacher blocks the lookup

CREATE OR REPLACE FUNCTION public.current_teacher_id()
RETURNS uuid
LANGUAGE sql
STABLE SECURITY DEFINER
AS $$
  SELECT id FROM teacher WHERE auth_user_id = auth.uid();
$$;
