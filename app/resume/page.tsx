import type { Metadata } from 'next';
import ResumePage from '@/components/site/ResumePage';

export const metadata: Metadata = {
  title: 'Resume and dossier | Sahl Anser Masool',
  description: 'Curriculum vitae for Sahl Anser Masool, an AI engineer and full-stack developer in Bengaluru.',
};

export default function Page() {
  return <ResumePage />;
}
