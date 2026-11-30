import type { Metadata } from 'next';
import Link from 'next/link';
import { ROLES, ROLE_IDS, VIDEO_SECONDS_PER_QUESTION } from '@/lib/hiring/questions';

export const metadata: Metadata = {
  title: 'Careers | Spider Sports Club',
  description:
    'Join Spider Sports Club — Youth Soccer Coach, Club Director, and Club Coordinator roles in Salt Lake City, Utah. Apply on our website: written questions, then 15-second video answers.',
};

export default function CareersPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-black text-zinc-100">Join the team</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
        Spider Sports Club is a youth soccer club in Salt Lake City — U12, U14, and U16,
        girls and boys, character first. We hire the same way we coach: the same
        questions for every candidate for the same role, and the video round decides
        who we meet live, never who we hire.
      </p>

      <section className="mt-6 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
        <h2 className="text-base font-bold text-zinc-100">How hiring works here</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-relaxed text-zinc-400">
          <li>Apply on this page — your details, then the written questions for the role.</li>
          <li>
            Record a short video answer for each video question — {VIDEO_SECONDS_PER_QUESTION}{' '}
            seconds each, one take, and it locks in when the time is up. There is no phone
            interview instead of video: if you cannot record a video, we cannot move
            forward.
          </li>
          <li>We review your answers and videos, and we decide whether to meet you.</li>
        </ol>
      </section>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {ROLE_IDS.map((roleId) => {
          const role = ROLES[roleId];
          return (
            <article
              key={role.id}
              className="flex flex-col rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6"
            >
              <h2 className="text-xl font-bold text-zinc-100">{role.title}</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-400">{role.blurb}</p>
              <ul className="mt-4 space-y-1 text-sm text-zinc-400">
                {role.duties.map((duty) => (
                  <li key={duty} className="flex gap-2">
                    <span aria-hidden="true" className="text-red-500">•</span>
                    <span>{duty}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm font-semibold text-zinc-200">{role.payLine}</p>
              <p className="mt-1 text-xs text-zinc-500">
                {role.written.length} written questions
                {role.video
                  ? ` · ${role.video.length} video questions, ${VIDEO_SECONDS_PER_QUESTION} seconds each`
                  : ' · video questions coming soon'}
              </p>
              <Link
                href={`/careers/${role.id}/apply`}
                className="mt-5 rounded-lg bg-red-600 px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-red-500"
              >
                Apply for {role.shortTitle} →
              </Link>
            </article>
          );
        })}
      </div>

      <p className="mt-8 text-xs leading-relaxed text-zinc-500">
        We only ask for what the role needs — no Social Security number, no date of birth.
        A background check comes later, before any work starts, and only with your consent.
      </p>
    </main>
  );
}
