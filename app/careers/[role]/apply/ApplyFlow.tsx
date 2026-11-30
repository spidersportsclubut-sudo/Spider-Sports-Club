'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import {
  videoSecondsFor,
  type HiringRole,
} from '@/lib/hiring/questions';

type Step = 'details' | 'written' | 'video' | 'done';

type VideoState =
  | 'ready' // question shown — candidate reads and prepares at their own pace
  | 'recording' // countdown running (started by the candidate's press)
  | 'uploading' // clip locked, uploading to storage
  | 'locked' // clip saved — one take, no re-record
  | 'error'; // upload failed — retry the upload (not a re-record)

const VIDEO_BUCKET = 'candidate-videos';
const VIDEO_BITRATE = 500000; // ~500 kbps → ~1 MB per 15-second clip, ~4 MB per 60-second clip
const MAX_RESUME_BYTES = 10 * 1024 * 1024;

const inputClass =
  'w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-red-600 focus:outline-none focus:ring-1 focus:ring-red-600';
const labelClass =
  'mb-1 block text-xs font-semibold uppercase tracking-wider text-zinc-400';
const buttonClass =
  'w-full rounded-lg bg-red-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-red-500 disabled:opacity-50';

function pickMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
    'video/mp4',
  ];
  for (const type of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(type)) return type;
    } catch {
      // Ignore — fall through to the default.
    }
  }
  return '';
}

function supported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    !!navigator.mediaDevices &&
    typeof navigator.mediaDevices.getUserMedia === 'function' &&
    typeof MediaRecorder !== 'undefined'
  );
}

export default function ApplyFlow({ role }: { role: HiringRole }) {
  const [step, setStep] = useState<Step>('details');
  const [configured, setConfigured] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Step 1 — details
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [experience, setExperience] = useState('');
  const [availability, setAvailability] = useState('');
  const [licenses, setLicenses] = useState('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);

  // Shared
  const [applicationId, setApplicationId] = useState<string | null>(null);

  // Step 2 — written answers, one per question, same order as the set.
  const [answers, setAnswers] = useState<string[]>(() =>
    role.written.map(() => '')
  );

  // Step 3 — video
  const videoQuestions = role.video ?? [];
  const videoSeconds = videoSecondsFor(role);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [videoState, setVideoState] = useState<VideoState>('ready');
  const [remaining, setRemaining] = useState(videoSeconds);
  const [lockedUrls, setLockedUrls] = useState<Record<number, string>>({});
  const [videoError, setVideoError] = useState<string | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const remainingRef = useRef(videoSeconds);
  const blobRef = useRef<Blob | null>(null);
  const videoElRef = useRef<HTMLVideoElement | null>(null);
  const applicationIdRef = useRef<string | null>(null);
  const questionIdxRef = useRef(0);
  const notifiedRef = useRef(false);

  questionIdxRef.current = questionIdx;

  useEffect(() => {
    try {
      createClient();
    } catch {
      setConfigured(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // Stop the camera and timers if the candidate leaves mid-recording.
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  function stopStream() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }

  function friendlyError(err: unknown): string {
    if (err instanceof Error) {
      if (/not configured/i.test(err.message)) {
        return 'Applications are not switched on yet — the club is still connecting its database. Please try again later.';
      }
      return err.message;
    }
    return 'Something went wrong. Please try again.';
  }

  /**
   * Fire-and-forget hiring alert, exactly once per completed application.
   * Never blocks the success screen and never fails the application —
   * a missing key, a failed send, or a failed call is all swallowed.
   * Only called when the application is COMPLETE (details + written
   * answers + videos all saved) — never on abandoned/incomplete ones.
   */
  function notifyHiringAlert() {
    const id = applicationIdRef.current;
    if (!id || notifiedRef.current) return;
    notifiedRef.current = true;
    void fetch('/api/hiring/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        applicationId: id,
        role: role.title,
        name: fullName.trim(),
        email: email.trim(),
      }),
    }).catch(() => undefined);
  }

  async function submitDetails(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!fullName.trim() || !email.trim()) {
      setError('Your name and email are required.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('That email does not look right — check it and try again.');
      return;
    }
    setBusy(true);
    try {
      const supabase = createClient();
      const id = crypto.randomUUID();
      let resumeUrl: string | null = null;
      if (resumeFile) {
        const safeName = resumeFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        const path = `applications/${id}/resume/${safeName}`;
        const { error: uploadError } = await supabase.storage
          .from(VIDEO_BUCKET)
          .upload(path, resumeFile, { contentType: resumeFile.type || undefined });
        if (uploadError) throw new Error(`Could not upload your resume: ${uploadError.message}`);
        resumeUrl = path;
      }
      const { error: insertError } = await supabase.from('applications').insert({
        id,
        role: role.id,
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        experience_summary: experience.trim(),
        availability: availability.trim(),
        licenses: licenses.trim(),
        resume_url: resumeUrl,
        status: 'received',
      });
      if (insertError) throw new Error(`Could not save your application: ${insertError.message}`);
      applicationIdRef.current = id;
      setApplicationId(id);
      setStep('written');
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  async function submitWritten(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (answers.some((a) => !a.trim())) {
      setError('Please answer every question — each one matters.');
      return;
    }
    if (!applicationIdRef.current) {
      setError('Your application did not save. Please go back and try again.');
      return;
    }
    setBusy(true);
    try {
      const supabase = createClient();
      const rows = role.written.map((question, i) => ({
        application_id: applicationIdRef.current as string,
        question_no: i + 1,
        question_text: question,
        answer_text: answers[i].trim(),
      }));
      const { error: insertError } = await supabase
        .from('application_answers')
        .insert(rows);
      if (insertError) throw new Error(`Could not save your answers: ${insertError.message}`);
      if (role.video) {
        setStep('video');
      } else {
        // No video step (Coordinator) — the application is complete here.
        setStep('done');
        notifyHiringAlert();
      }
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  function stopRecording() {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    }
  }

  /**
   * One press starts it all: camera on, recording starts, countdown runs.
   * Nothing starts on its own — the candidate reads the question and
   * prepares at their own pace, then presses Record when ready. That is
   * what makes the one-take rule fair.
   */
  async function startRecording() {
    setVideoError(null);
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 } },
        audio: true,
      });
    } catch {
      setVideoError(
        'We could not access your camera or microphone. Check the browser permission and try again — without video we cannot move forward.'
      );
      return;
    }
    streamRef.current = stream;
    if (videoElRef.current) {
      videoElRef.current.srcObject = stream;
      await videoElRef.current.play().catch(() => undefined);
    }
    chunksRef.current = [];
    blobRef.current = null;
    const mimeType = pickMimeType();
    const recorder = new MediaRecorder(stream, {
      videoBitsPerSecond: VIDEO_BITRATE,
      ...(mimeType ? { mimeType } : {}),
    });
    recorderRef.current = recorder;
    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) chunksRef.current.push(event.data);
    };
    recorder.onstop = () => {
      stopStream();
      const blob = new Blob(chunksRef.current, {
        type: mimeType || 'video/webm',
      });
      blobRef.current = blob;
      setVideoState('uploading');
      void uploadClip(blob);
    };
    recorder.start(250);
    remainingRef.current = videoSeconds;
    setRemaining(videoSeconds);
    setVideoState('recording');
    timerRef.current = setInterval(() => {
      remainingRef.current -= 1;
      setRemaining(remainingRef.current);
      if (remainingRef.current <= 0) {
        stopRecording();
      }
    }, 1000);
  }

  async function uploadClip(blob: Blob) {
    const idx = questionIdxRef.current;
    const question = videoQuestions[idx];
    const id = applicationIdRef.current;
    if (!question || !id) {
      setVideoState('error');
      setVideoError('Your application did not save. Please start again from the beginning.');
      return;
    }
    try {
      const supabase = createClient();
      const ext = blob.type.includes('mp4') ? 'mp4' : 'webm';
      const path = `applications/${id}/q${idx + 1}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from(VIDEO_BUCKET)
        .upload(path, blob, { contentType: blob.type || undefined, upsert: true });
      if (uploadError) throw new Error(uploadError.message);
      const { error: insertError } = await supabase.from('application_videos').insert({
        application_id: id,
        question_no: idx + 1,
        question_text: question,
        storage_path: path,
        duration_sec: videoSeconds,
      });
      if (insertError) throw new Error(insertError.message);
      setLockedUrls((prev) => ({ ...prev, [idx]: URL.createObjectURL(blob) }));
      setVideoState('locked');
      // Move to the next question — or finish when the last one locks in.
      window.setTimeout(() => {
        if (idx + 1 >= videoQuestions.length) {
          setStep('done');
          notifyHiringAlert();
        } else {
          setQuestionIdx(idx + 1);
          setVideoState('ready');
          setRemaining(videoSeconds);
        }
      }, 1200);
    } catch (err) {
      setVideoState('error');
      setVideoError(
        `Your answer was recorded but the upload failed (${friendlyError(err)}). Your recording is kept — tap "Retry upload" to send it. No re-record needed.`
      );
    }
  }

  async function retryUpload() {
    if (!blobRef.current) return;
    setVideoError(null);
    setVideoState('uploading');
    await uploadClip(blobRef.current);
  }

  if (!configured) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <div className="rounded-2xl border border-amber-800 bg-amber-950/40 p-6">
          <h1 className="text-xl font-bold text-amber-200">Applications are not switched on yet</h1>
          <p className="mt-2 text-sm leading-relaxed text-amber-200/80">
            The club is still connecting its database. Please check back soon, or apply
            through our Indeed posting in the meantime.
          </p>
          <Link href="/careers" className="mt-4 inline-block text-sm font-semibold text-amber-300 underline">
            ← Back to careers
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <p className="text-sm font-semibold text-red-400">
        <Link href="/careers" className="hover:text-red-300">← Careers</Link>
        {' · '}
        {role.title}
      </p>
      <h1 className="mt-2 text-2xl font-black text-zinc-100">Apply — {role.title}</h1>
      <p className="mt-1 text-sm text-zinc-400">{role.payLine}</p>

      {/* Progress — Coordinator has no video step yet, so it shows two steps. */}
      <ol className="mt-6 flex gap-2 text-xs font-semibold">
        {(
          [
            { id: 'details', label: 'Your details' },
            { id: 'written', label: 'Written questions' },
            ...(role.video ? [{ id: 'video', label: 'Video answers' }] : []),
          ] as { id: Step; label: string }[]
        ).map((s, i) => {
          const done =
            (s.id === 'details' && step !== 'details') ||
            (s.id === 'written' && (step === 'video' || step === 'done')) ||
            (s.id === 'video' && step === 'done');
          const current = step === s.id;
          return (
            <li
              key={s.id}
              className={`flex-1 rounded-lg px-3 py-2 text-center ${
                done
                  ? 'bg-emerald-600/20 text-emerald-300'
                  : current
                    ? 'bg-red-600 text-white'
                    : 'bg-zinc-800 text-zinc-400'
              }`}
            >
              {i + 1}. {s.label}
            </li>
          );
        })}
      </ol>

      {error && (
        <p role="alert" className="mt-4 rounded-lg border border-red-600/40 bg-red-600/10 px-3 py-2 text-sm text-red-300">
          {error}
        </p>
      )}

      {step === 'details' && (
        <form onSubmit={submitDetails} className="mt-6 space-y-4">
          <div>
            <label htmlFor="fullName" className={labelClass}>Full name *</label>
            <input id="fullName" type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className={inputClass} autoComplete="name" />
          </div>
          <div>
            <label htmlFor="email" className={labelClass}>Email *</label>
            <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} autoComplete="email" />
          </div>
          <div>
            <label htmlFor="phone" className={labelClass}>Phone</label>
            <input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} autoComplete="tel" />
          </div>
          <div>
            <label htmlFor="experience" className={labelClass}>Experience — coaching, playing, or coordination work</label>
            <textarea id="experience" rows={3} value={experience} onChange={(e) => setExperience(e.target.value)} className={inputClass} placeholder="Teams, ages, years, licenses — whatever fits." />
          </div>
          <div>
            <label htmlFor="availability" className={labelClass}>Availability — which evenings and weekends work for you?</label>
            <textarea id="availability" rows={2} value={availability} onChange={(e) => setAvailability(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="licenses" className={labelClass}>Licenses or training you hold</label>
            <input id="licenses" type="text" value={licenses} onChange={(e) => setLicenses(e.target.value)} className={inputClass} placeholder="e.g. US Soccer Grassroots, UEFA C — or none yet." />
          </div>
          <div>
            <label htmlFor="resume" className={labelClass}>Resume <span className="font-normal normal-case text-zinc-500">(optional — PDF or Word, up to 10 MB)</span></label>
            <input
              id="resume"
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={(e) => {
                const file = e.target.files?.[0] ?? null;
                if (file && file.size > MAX_RESUME_BYTES) {
                  setError('That resume is over 10 MB — please use a smaller file.');
                  e.target.value = '';
                  setResumeFile(null);
                  return;
                }
                setResumeFile(file);
              }}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-300 file:mr-3 file:rounded-md file:border-0 file:bg-zinc-800 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-zinc-200"
            />
          </div>
          <button type="submit" disabled={busy} className={buttonClass}>
            {busy ? 'Saving…' : 'Continue to the written questions →'}
          </button>
          <p className="text-center text-xs text-zinc-500">
            We only ask for what the role needs — no Social Security number, no date of birth.
          </p>
        </form>
      )}

      {step === 'written' && (
        <form onSubmit={submitWritten} className="mt-6 space-y-5">
          <p className="text-sm leading-relaxed text-zinc-400">
            The same questions for every {role.shortTitle.toLowerCase()} candidate. Answer each
            one in your own words — there are no trick questions.
          </p>
          {role.written.map((question, i) => (
            <div key={i}>
              <label htmlFor={`q${i + 1}`} className="mb-1 block text-sm font-semibold text-zinc-100">
                {i + 1}. {question}
              </label>
              <textarea
                id={`q${i + 1}`}
                required
                rows={3}
                value={answers[i]}
                onChange={(e) =>
                  setAnswers((prev) => prev.map((a, j) => (j === i ? e.target.value : a)))
                }
                className={inputClass}
              />
            </div>
          ))}
          <button type="submit" disabled={busy} className={buttonClass}>
            {busy ? 'Saving…' : role.video ? 'Continue to the video answers →' : 'Submit application →'}
          </button>
        </form>
      )}

      {step === 'video' && (
        <div className="mt-6">
          {role.video ? (
            <>
              <p className="text-sm leading-relaxed text-zinc-400">
                Question {questionIdx + 1} of {videoQuestions.length} — read it, take
                your time to prepare, then press Record when you are ready. You get{' '}
                {videoSeconds} seconds, one take. When the time is up your
                answer locks in and we move to the next question. There is no re-record
                and no skip. There is no phone interview instead of video: if you cannot
                record a video, we cannot move forward.
              </p>

              {!supported() ? (
                <div className="mt-4 rounded-lg border border-red-600/40 bg-red-600/10 p-4">
                  <p className="text-sm font-semibold text-red-300">This browser cannot record video</p>
                  <p className="mt-1 text-sm leading-relaxed text-red-200/80">
                    Video answers are part of the application — a coach who cannot express
                    themselves on video cannot coach on the field. Please try again from a
                    phone or a browser that allows camera and microphone access. Your written
                    answers are already saved.
                  </p>
                </div>
              ) : (
                <div className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4">
                  <p className="text-base font-bold leading-snug text-zinc-100">
                    {questionIdx + 1}. {videoQuestions[questionIdx]}
                  </p>

                  <div className="relative mt-4 overflow-hidden rounded-xl bg-black">
                    <video
                      ref={videoElRef}
                      muted
                      playsInline
                      className="aspect-[4/3] w-full object-cover"
                    />
                    {videoState === 'recording' && (
                      <div className="absolute right-3 top-3 flex items-center gap-2 rounded-full bg-black/70 px-3 py-1.5">
                        <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-500" aria-hidden="true" />
                        <span className="text-lg font-black tabular-nums text-white">
                          0:{remaining.toString().padStart(2, '0')}
                        </span>
                      </div>
                    )}
                    {videoState === 'ready' && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/60 p-4 text-center">
                        <p className="text-sm text-zinc-300">
                          Press Record when you are ready — your camera turns on and the{' '}
                          {videoSeconds}-second countdown starts.
                        </p>
                      </div>
                    )}
                  </div>

                  {videoState === 'locked' && lockedUrls[questionIdx] && (
                    <div className="mt-4">
                      <p className="text-sm font-semibold text-emerald-300">Locked in ✓</p>
                      <video src={lockedUrls[questionIdx]} controls playsInline className="mt-2 aspect-[4/3] w-full rounded-xl bg-black object-cover" />
                    </div>
                  )}

                  {videoError && (
                    <p role="alert" className="mt-4 rounded-lg border border-red-600/40 bg-red-600/10 px-3 py-2 text-sm text-red-300">
                      {videoError}
                    </p>
                  )}

                  <div className="mt-4 flex gap-2">
                    {videoState === 'ready' && (
                      <button type="button" onClick={() => void startRecording()} className={buttonClass}>
                        Record your answer — {videoSeconds} seconds
                      </button>
                    )}
                    {videoState === 'recording' && (
                      <p className="w-full rounded-lg bg-zinc-800 px-4 py-3 text-center text-sm font-semibold text-zinc-200">
                        Recording… it locks in at 0:00.
                      </p>
                    )}
                    {videoState === 'uploading' && (
                      <p className="w-full rounded-lg bg-zinc-800 px-4 py-3 text-center text-sm font-semibold text-zinc-200">
                        Saving your answer…
                      </p>
                    )}
                    {videoState === 'locked' && (
                      <p className="w-full rounded-lg bg-emerald-600/20 px-4 py-3 text-center text-sm font-semibold text-emerald-300">
                        Locked in — moving to the next question…
                      </p>
                    )}
                    {videoState === 'error' && (
                      <button type="button" onClick={() => void retryUpload()} className={buttonClass}>
                        Retry upload
                      </button>
                    )}
                  </div>
                  <p className="mt-3 text-center text-xs text-zinc-500">
                    {Object.keys(lockedUrls).length} of {videoQuestions.length} answers locked in ·{' '}
                    {videoQuestions.length * videoSeconds} seconds total per candidate
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="mt-4 rounded-lg border border-amber-800 bg-amber-950/40 p-4">
              <p className="text-sm font-semibold text-amber-200">Video step coming soon</p>
              <p className="mt-1 text-sm leading-relaxed text-amber-200/80">{role.videoPendingNote}</p>
            </div>
          )}
        </div>
      )}

      {step === 'done' && (
        <div className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 text-center">
          <h2 className="text-xl font-bold text-zinc-100">Thank you — your application is in.</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-zinc-400">
            We review every application ourselves. If we want to meet you, we will be in
            touch — no calendar link until we decide. And if you decide this is not for
            you, no hard feelings.
          </p>
          <p className="mt-4 text-sm font-semibold text-zinc-200">— Spider Sports Club</p>
          <Link href="/careers" className="mt-6 inline-block rounded-lg border border-zinc-700 px-4 py-2.5 text-sm font-semibold text-zinc-200 hover:bg-zinc-800">
            ← Back to careers
          </Link>
        </div>
      )}

      <p className="mt-8 text-center text-xs text-zinc-500">
        Application reference: {applicationId ?? '—'}
      </p>
    </main>
  );
}
