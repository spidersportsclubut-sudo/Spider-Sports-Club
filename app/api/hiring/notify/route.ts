import { sendHiringAlert } from '@/lib/email';

export const dynamic = 'force-dynamic';

interface NotifyRequest {
  applicationId?: string;
  role?: string;
  name?: string;
  email?: string;
}

/**
 * POST /api/hiring/notify
 * Sends the new-application alert email for a COMPLETED hiring-portal
 * application. Called fire-and-forget from the apply flow — always
 * returns ok so a missing key or a failed send can never break or
 * block an application.
 */
export async function POST(req: Request) {
  let body: NotifyRequest;
  try {
    body = (await req.json()) as NotifyRequest;
  } catch {
    return Response.json({ ok: true });
  }

  const { applicationId, role, name, email } = body;
  if (
    !applicationId ||
    !role ||
    !name?.trim() ||
    !email?.trim() ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    // Minimal validation failed — nothing to alert on. Still ok: the
    // application itself was already saved by the apply flow.
    return Response.json({ ok: true });
  }

  await sendHiringAlert({
    applicationId,
    role,
    name: name.trim(),
    email: email.trim(),
  });
  return Response.json({ ok: true });
}
