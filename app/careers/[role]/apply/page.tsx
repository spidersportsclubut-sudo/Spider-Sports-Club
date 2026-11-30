import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ROLES, ROLE_IDS, isRoleId, videoSecondsFor } from '@/lib/hiring/questions';
import ApplyFlow from './ApplyFlow';

export function generateStaticParams() {
  return ROLE_IDS.map((role) => ({ role }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ role: string }>;
}): Promise<Metadata> {
  const { role } = await params;
  if (!isRoleId(role)) return { title: 'Apply | Spider Sports Club' };
  return {
    title: `Apply — ${ROLES[role].title} | Spider Sports Club`,
    description: `Apply for the ${ROLES[role].title} role at Spider Sports Club. Written questions, then ${videoSecondsFor(ROLES[role])}-second video answers.`,
    robots: { index: false, follow: false },
  };
}

export default async function ApplyPage({
  params,
}: {
  params: Promise<{ role: string }>;
}) {
  const { role } = await params;
  if (!isRoleId(role)) notFound();
  return <ApplyFlow role={ROLES[role]} />;
}
