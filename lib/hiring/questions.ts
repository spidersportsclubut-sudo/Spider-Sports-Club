/**
 * Hiring portal — roles and screener questions.
 *
 * Wording is copied EXACTLY from the source files — never paraphrased,
 * never invented. Internal annotations from those files (competency
 * tags in parentheses) are not part of the question and are left out.
 *
 * Sources:
 *   Coach written + video — ssc-coach-indeed-screener-next-step-2026-11-20.md
 *   Director written + video — ssc-director-indeed-screener-next-step-2026-11-20.md
 *   Coordinator written — Interview Conductor skill §1 (8-question
 *     pre-screen), via ssc-coordinator-interview-script-scorecard-2026-11-19.md.
 *     Coordinator video set is still TBD (needs the rebuild) — the role
 *     runs written-only and the video step is marked pending. Do NOT
 *     invent video questions for it.
 */

export type RoleId = 'coach' | 'director' | 'coordinator';

export interface HiringRole {
  id: RoleId;
  title: string;
  shortTitle: string;
  blurb: string;
  /** Plain-language pay line. Coordinator: pay undecided — no number, ever. */
  payLine: string;
  /** What the role does, in plain words. */
  duties: string[];
  written: string[];
  /** null = video step pending (Coordinator). */
  video: string[] | null;
  /** Seconds allowed per video answer for this role (default 15). */
  videoSecondsPerQuestion?: number;
  videoPendingNote?: string;
}

export const VIDEO_SECONDS_PER_QUESTION = 15;
export const VIDEO_QUESTIONS_PER_CANDIDATE = 4;

/** Seconds allowed per video answer for a role — the Director gets one 60-second intro. */
export function videoSecondsFor(role: HiringRole): number {
  return role.videoSecondsPerQuestion ?? VIDEO_SECONDS_PER_QUESTION;
}

export const ROLES: Record<RoleId, HiringRole> = {
  coach: {
    id: 'coach',
    title: 'Youth Soccer Coach',
    shortTitle: 'Coach',
    blurb:
      'Coach one of our U12, U14, or U16 teams — girls and boys, twice a week plus weekend matches. Character first: you are teaching young players who to be, not just how to play.',
    payLine: 'Part-time, 1099 — $25–$30 per 60-minute session.',
    duties: [
      'Run two 60-minute sessions a week plus weekend matches.',
      'Coach one team of up to 18 players, U12, U14, or U16.',
      'Follow the club curriculum and run Team Talks — character first.',
    ],
    written: [
      'Tell us about a time you taught a young player a character lesson, not just a soccer skill. What happened, and what changed?',
      'A parent is shouting instructions from the sideline that contradict yours. What do you do, in the moment and after?',
      'Tell us about a team that was struggling. What did you change, and how did you know it worked?',
      'Your first month with us: how would you help bring players in? (Winter is meet-and-play; no winter tryouts.)',
      'What age groups have you coached, and for how long? (U12 / U14 / U16, boys and girls.)',
      'Which of the club DNA values — Family, Teamwork, Ambition, Respect, Effort, Humility — matters most to you as a coach, and why? Give an example.',
      'Have you coached for another club or program that could conflict with this role (schedule, non-compete, exclusivity)? If yes, what?',
    ],
    video: [
      'Walk us through your availability — which evenings and weekends work best for you, and when you could start.',
      "What's your plan to grow as a coach — what licenses or training would you take on first?",
      "Tell us about your playing background and how it shapes how you'd coach our U12s, U14s, and U16s.",
      'Tell us about a moment on the field where the value that matters most to you showed up in your coaching.',
    ],
  },
  director: {
    id: 'director',
    title: 'Club Director',
    shortTitle: 'Director',
    blurb:
      'Run the soccer side of Spider Sports Club. The infrastructure is already built — Handbook, code of conduct, curriculum, and how payments are allocated are all in place. Your first job: find the coaches and fill the teams in Salt Lake County, getting people into their roles.',
    payLine:
      'Part-time, W-2 employee — $12,200 a year with one team, up to $30,200 with six teams. Base $5,000 a year (paid monthly) + $600/month for the first team at 18 players + $300/month for each additional team.',
    duties: [
      'Find the coaches and fill the teams in Salt Lake County — recruit and onboard the first coaches, run meet-and-play through the winter indoor league, and form the first teams for spring.',
      'Recruit, support, and hold coaches to the club standard.',
      'Own parent communication and the soccer program end to end.',
    ],
    written: [
      'What teams and coaches have you led, and at what level? Give numbers: teams, players, coaches.',
      'Tell us about a program you ran end to end — recruiting, season rollout, parent communication. What did you build or fix, and what did it look like a season later?',
      'Our club is already being built — curriculum, systems, brand, website, field and league tracks in place. What does "run the soccer side" mean to you, in your first month?',
      'Your first 90 days with us: recruit and onboard the first coaches, run meet-and-play through the winter indoor league, and form the first teams for spring. What would your first 90 days look like, week by week?',
      'How do you recruit and keep good coaches? How do you handle a coach who is not meeting the standard?',
      'A parent complains about playing time or a coaching decision. How do you handle it?',
      'Is there anything about the role as posted — part-time, W-2 employee, background check — that does not work for you?',
    ],
    video: [
      'Tell us about yourself and why you want to run the soccer side of Spider Sports Club.',
    ],
    videoSecondsPerQuestion: 60,
  },
  coordinator: {
    id: 'coordinator',
    title: 'Club Coordinator',
    shortTitle: 'Coordinator',
    blurb:
      'Keep the club running — registrations, schedules, families, and messages. You are the person who makes sure nothing drops: people, dates, forms, all of it.',
    payLine: 'Compensation is a negotiated payment arrangement — discussed at interview.',
    duties: [
      'Track registrations, schedules, and family messages without dropping any.',
      'Talk to parents and families — in person, by phone, and in writing.',
      'Keep the club’s trackers, forms, and calendars up to date.',
    ],
    written: [
      'What admin, operations, or coordination work have you done — for a club, a team, a school, or a business?',
      'How do you keep track of many moving pieces (people, dates, forms) without dropping any?',
      'How comfortable are you talking to parents and families — in person, by phone, and in writing?',
      'What tools have you used (spreadsheets, forms, calendars, messaging apps)?',
      'Availability: which days and hours can you give, and when could you start?',
      'Do you speak Spanish? (A plus, not a requirement.)',
      'Compensation for this role is a negotiated payment arrangement, discussed at interview. Are you comfortable with that?',
      'Is there anything that would stop you passing a background check?',
    ],
    video: null,
    videoPendingNote:
      'The video questions for this role are still being finalized. You can apply with the written questions now — we will send the video step when it is ready.',
  },
};

export const ROLE_IDS = Object.keys(ROLES) as RoleId[];

export function isRoleId(value: string): value is RoleId {
  return value === 'coach' || value === 'director' || value === 'coordinator';
}

/** Application statuses. 'received' is the only status the public flow may file. */
export const APPLICATION_STATUSES = [
  'received',
  'reviewing',
  'shortlisted',
  'rejected',
  'hired',
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

/** Statuses that count as a final decision — only these may be deleted. */
export const FINAL_STATUSES: ApplicationStatus[] = ['rejected', 'hired'];

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  received: 'Received',
  reviewing: 'Reviewing',
  shortlisted: 'Shortlisted',
  rejected: 'Rejected',
  hired: 'Hired',
};
