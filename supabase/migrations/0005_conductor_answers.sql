-- ============================================================
-- Spider Sports Club — hiring portal, Conductor read path
-- Migration 0005. Copy-paste ready for the Supabase SQL editor
-- (Dashboard → SQL → New query). Safe to run twice.
--
-- Adds get_application_answers so the scheduled portal watch can
-- hand a new application to the Interview Conductor for a draft
-- score on the WRITTEN answers. SECURITY DEFINER, anon-executable,
-- same pattern as get_new_applications in migration 0004.
--
-- Returns only the written answers for one application id (UUIDs
-- are unguessable). No videos — video clips stay in private
-- storage and are scored by hand in the admin review screen.
-- ============================================================

create or replace function public.get_application_answers(p_application_id uuid)
returns table (
  question_no int,
  question_text text,
  answer_text text
)
language sql
security definer
stable
set search_path = public
as $$
  select a.question_no, a.question_text, a.answer_text
  from public.application_answers a
  where a.application_id = p_application_id
  order by a.question_no asc;
$$;

grant execute on function public.get_application_answers(uuid) to anon;
