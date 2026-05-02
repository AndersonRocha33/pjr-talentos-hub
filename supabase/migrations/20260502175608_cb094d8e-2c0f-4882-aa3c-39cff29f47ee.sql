-- Remove policies that call the SECURITY DEFINER helper during client-side RLS checks
DROP POLICY IF EXISTS roles_admin_all ON public.user_roles;

DROP POLICY IF EXISTS posts_admin_delete ON public.posts;
DROP POLICY IF EXISTS posts_admin_insert ON public.posts;
DROP POLICY IF EXISTS posts_admin_update ON public.posts;
DROP POLICY IF EXISTS posts_public_select ON public.posts;

DROP POLICY IF EXISTS events_admin_delete ON public.events;
DROP POLICY IF EXISTS events_admin_insert ON public.events;
DROP POLICY IF EXISTS events_admin_update ON public.events;

-- Ensure authenticated users can read their own role row
DROP POLICY IF EXISTS user_roles_self_select ON public.user_roles;
CREATE POLICY user_roles_self_select
ON public.user_roles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Posts: published posts are public; authenticated admins can see all posts and manage posts
CREATE POLICY posts_public_published_select
ON public.posts
FOR SELECT
TO anon, authenticated
USING (published = true);

CREATE POLICY posts_admin_select
ON public.posts
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role = 'admin'::public.app_role
  )
);

CREATE POLICY posts_admin_insert
ON public.posts
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role = 'admin'::public.app_role
  )
);

CREATE POLICY posts_admin_update
ON public.posts
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role = 'admin'::public.app_role
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role = 'admin'::public.app_role
  )
);

CREATE POLICY posts_admin_delete
ON public.posts
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role = 'admin'::public.app_role
  )
);

-- Events: public read remains open; authenticated admins can manage events
CREATE POLICY events_admin_insert
ON public.events
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role = 'admin'::public.app_role
  )
);

CREATE POLICY events_admin_update
ON public.events
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role = 'admin'::public.app_role
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role = 'admin'::public.app_role
  )
);

CREATE POLICY events_admin_delete
ON public.events
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role = 'admin'::public.app_role
  )
);

-- The helper is no longer required by exposed policies; revoke direct client execution.
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon, authenticated;