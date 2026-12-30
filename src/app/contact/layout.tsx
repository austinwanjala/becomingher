import type { Metadata } from 'next';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Contact Us | Becoming Her',
  description:
    'Get in touch with the Becoming Her coaching team for inquiries about programmes, private 1-on-1 sessions, or technical support.',
  path: '/contact',
});

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
