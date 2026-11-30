import { notFound } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { ROLES, STATUS_LABELS, FINAL_STATUSES, isRoleId } from '@/lib/hiring/questions';
import { isMissingTable } from '../../lib';
import StatusActions from './StatusActions';
import DeleteApplicationButton from './DeleteApplicationButton';

export const dynamic = 'force-dynamic';

type Answer = { question_no: number; question_text: string; answer_text: string };
type Video = {
  question_no: number;
  question_text: string;
  storage_path: string;
  duration_sec: number;
};

export default async function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: app, error: appError } = await supabase
    .from('applications')
    .select(
      'id, created_at, role, full_name, email, phone, experience_summary, availability, licenses, resume_url, status'
    )
    .eq('id', id)
    .single();
  if (appError || !app) {
    if (isMissingTable(appError)) {
      return (
        <main>
          <p className="rounded-lg border border-amber-800 bg-amber-950/40 p-3 text-sm text-amber-200">
            The hiring tables are not set up yet. Run{' '}
            <code className="font-mono text-xs">supabase/migrations/0004_hiring_portal.sql</code>{' '}
            in the Supabase SQL editor.
          </p>
        </main>
      );
    }
    notFound();
  }

  const [answersRes, videosRes] = await Promise.all([
    supabase
      .from('application_answers')
      .select('question_no, question_text, answer_text')
      .eq('application_id', id)
      .order('question_no', { ascending: true }),
    supabase
      .from('application_videos')
      .select('question_no, question_text, storage_path, duration_sec')
      .eq('application_id', id)
      .order('question_no', { ascending: true }),
  ]);
  const answers = (answersRes.data ?? []) as Answer[];
  const videos = (videosRes.data ?? []) as Video[];

  // Signed URLs for playback (bucket is private — staff only).
  const videoUrls = new Map<number, string>();
  for (const video of videos) {
    const { data } = await supabase.storage
      .from('candidate-videos')
      .createSignedUrl(video.storage_path, 3600);
    if (data?.signedUrl) videoUrls.set(video.question_no, data.signedUrl);
  }
  let resumeUrl: string | null = null;
  if (app.resume_url) {
    const { data } = await supabase.storage
      .from('candidate-videos')
      .createSignedUrl(app.resume_url, 3600);
    resumeUrl = data?.signedUrl ?? null;
  }

  const role = isRoleId(app.role) ? ROLES[app.role] : null;
  const isFinal = (FINAL_STATUSES as string[]).includes(app.status);

  return (
    <main>
      <p className="text-sm font-semibold text-red-400">
        <Link href="/staff/admin/applications" className="hover:text-red-300">
          ← Applications
        </Link>
      </p>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-zinc-100">{app.full_name}</h1>
          <p className="mt-1 text-sm text-zinc-400">
            {role?.title ?? app.role} · Applied {new Date(app.created_at).toLocaleString()}
          </p>
        </div>
        <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs font-semibold text-zinc-300">
          {STATUS_LABELS[app.status as keyof typeof STATUS_LABELS] ?? app.status}
        </span>
      </div>

      {/* Details */}
      <section className="mt-6 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
        <h2 className="text-base font-bold text-zinc-100">Details</h2>
        <dl className="mt-3 space-y-2 text-sm">
          <div className="flex gap-2"><dt className="w-28 shrink-0 text-zinc-500">Email</dt><dd className="text-zinc-200">{app.email}</dd></div>
          <div className="flex gap-2"><dt className="w-28 shrink-0 text-zinc-500">Phone</dt><dd className="text-zinc-200">{app.phone || '—'}</dd></div>
          <div className="flex gap-2"><dt className="w-28 shrink-0 text-zinc-500">Experience</dt><dd className="text-zinc-200">{app.experience_summary || '—'}</dd></div>
          <div className="flex gap-2"><dt className="w-28 shrink-0 text-zinc-500">Availability</dt><dd className="text-zinc-200">{app.availability || '—'}</dd></div>
          <div className="flex gap-2"><dt className="w-28 shrink-0 text-zinc-500">Licenses</dt><dd className="text-zinc-200">{app.licenses || '—'}</dd></div>
          <div className="flex gap-2">
            <dt className="w-28 shrink-0 text-zinc-500">Resume</dt>
            <dd className="text-zinc-200">
              {resumeUrl ? (
                <a href={resumeUrl} target="_blank" rel="noreferrer" className="font-semibold text-red-400 hover:text-red-300">
                  Open resume ↗
                </a>
              ) : (
                '—'
              )}
            </dd>
          </div>
        </dl>
      </section>

      {/* Written answers */}
      <section className="mt-6">
        <h2 className="text-lg font-bold text-zinc-100">Written answers</h2>
        {answers.length === 0 ? (
          <p className="mt-2 text-sm text-zinc-500">No written answers filed.</p>
        ) : (
          <div className="mt-3 space-y-3">
            {answers.map((a) => (
              <div key={a.question_no} className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
                <p className="text-sm font-semibold text-zinc-100">
                  {a.question_no}. {a.question_text}
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-zinc-300">
                  {a.answer_text}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Video answers */}
      <section className="mt-6">
        <h2 className="text-lg font-bold text-zinc-100">Video answers</h2>
        <p className="mt-1 text-xs text-zinc-500">
          15 seconds each, one take. Video decides who to meet live, never who to hire.
        </p>
        {videos.length === 0 ? (
          <p className="mt-2 rounded-lg border border-amber-800 bg-amber-950/40 p-3 text-sm text-amber-200">
            No video answers yet
            {role && !role.video
              ? ' — the video questions for this role are still being finalized.'
              : '.'}
          </p>
        ) : (
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {videos.map((v) => (
              <div key={v.question_no} className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
                <p className="text-sm font-semibold text-zinc-100">
                  {v.question_no}. {v.question_text}
                </p>
                {videoUrls.get(v.question_no) ? (
                  <video
                    src={videoUrls.get(v.question_no)}
                    controls
                    playsInline
                    preload="metadata"
                    className="mt-3 aspect-[4/3] w-full rounded-lg bg-black object-cover"
                  />
                ) : (
                  <p className="mt-3 text-sm text-red-300">Could not load this video.</p>
                )}
                <p className="mt-2 text-xs text-zinc-500">{v.duration_sec} seconds · one take</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Interview Conductor slot — deliberately NOT a scoring system. */}
      <section className="mt-6 rounded-xl border border-dashed border-zinc-700 bg-zinc-900/40 p-4">
        <h2 className="text-base font-bold text-zinc-100">Interview Conductor — draft score</h2>
        <p className="mt-1 text-sm leading-relaxed text-zinc-400">
          Slot reserved for the Interview Conductor. It drafts the score and the
          hire / no-hire recommendation from these answers — it never decides a hire,
          and nothing on this page scores a candidate automatically.
        </p>
        <p className="mt-2 text-sm text-zinc-500">
          No draft filed yet. When the Conductor scores this candidate, its draft appears here.
        </p>
      </section>

      {/* Status + delete */}
      <section className="mt-6 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
        <h2 className="text-base font-bold text-zinc-100">Decision</h2>
        <StatusActions applicationId={app.id} currentStatus={app.status} />
        <div className="mt-5 border-t border-zinc-800 pt-4">
          <DeleteApplicationButton
            applicationId={app.id}
            isFinal={isFinal}
            fullName={app.full_name}
          />
          {!isFinal && (
            <p className="mt-2 text-xs text-zinc-500">
              Delete unlocks after a final decision — mark the candidate rejected or hired first.
              Deleting removes the application, its answers, and its videos, and keeps a
              one-line record (name, role, outcome, date).
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
