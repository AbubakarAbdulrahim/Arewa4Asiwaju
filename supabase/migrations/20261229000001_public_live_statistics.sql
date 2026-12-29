CREATE OR REPLACE FUNCTION public.get_public_live_statistics()
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT jsonb_build_object(
    'total_members',
    (
      SELECT count(DISTINCT membership.profile_id)
      FROM public.memberships AS membership
      JOIN public.profiles AS profile ON profile.id = membership.profile_id
      WHERE membership.status = 'active'
        AND EXISTS (
          SELECT 1
          FROM public.role_assignments AS member_role
          WHERE member_role.user_id = membership.profile_id
            AND member_role.role = 'member'
        )
        AND lower(coalesce(profile.email, '')) NOT LIKE '%@example.test'
        AND lower(coalesce(profile.email, '')) NOT LIKE '%@example.com'
        AND lower(coalesce(profile.full_name, '')) NOT LIKE 'registration smoke test%'
    )
  );
$$;

REVOKE ALL ON FUNCTION public.get_public_live_statistics() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_public_live_statistics() TO anon, authenticated;
