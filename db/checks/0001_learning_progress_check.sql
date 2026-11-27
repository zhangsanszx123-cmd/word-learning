-- Read-only post-migration verification. Every row should return true/expected values.

select
  to_regclass('public.user_book_progress') is not null as has_user_book_progress,
  to_regclass('public.user_word_progress') is not null as has_user_word_progress,
  to_regclass('public.books_public_sort_idx') is not null as has_books_public_sort_idx,
  to_regclass('public.words_book_order_idx') is not null as has_words_book_order_idx;

select
  exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'books'
      and column_name = 'is_published'
      and data_type = 'boolean'
  ) as has_books_is_published,
  exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'books'
      and column_name = 'sort_order'
      and data_type = 'integer'
  ) as has_books_sort_order;

select tablename, rowsecurity
from pg_tables
where schemaname = 'public'
  and tablename in (
    'auth_users',
    'auth_sessions',
    'user_book_progress',
    'user_word_progress'
  )
order by tablename;

select
  conrelid::regclass::text as table_name,
  conname as constraint_name,
  contype as constraint_type
from pg_constraint
where connamespace = 'public'::regnamespace
  and conrelid in (
    'public.user_book_progress'::regclass,
    'public.user_word_progress'::regclass
  )
order by table_name, constraint_name;
