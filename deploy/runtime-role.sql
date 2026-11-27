-- Apply using an operator connection after creating the dedicated login role.
-- No credentials are stored here. Existing user-facing RLS policies are retained.
GRANT USAGE ON SCHEMA public TO word_learning_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.books, public.words, public.auth_users, public.auth_sessions,
  public.user_book_progress, public.user_word_progress,
  public."admin-users", public."admin-session", public.profiles
TO word_learning_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO word_learning_app;

DO $$
DECLARE table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'books', 'words', 'auth_users', 'auth_sessions', 'user_book_progress',
    'user_word_progress', 'admin-users', 'admin-session', 'profiles'
  ] LOOP
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies
      WHERE schemaname='public' AND tablename=table_name
        AND policyname='word_learning_service_access'
    ) THEN
      EXECUTE format(
        'CREATE POLICY word_learning_service_access ON public.%I FOR ALL TO word_learning_app USING (true) WITH CHECK (true)',
        table_name
      );
    END IF;
  END LOOP;
END $$;
