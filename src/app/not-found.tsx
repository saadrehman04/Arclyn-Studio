import Link from 'next/link';
import { Logo } from '@/components/shared/Logo';

/**
 * Next.js ships this file's JavaScript with every route, so keep it light:
 * importing the main navigation here would load it on the tours page too.
 */
export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[100svh] w-full max-w-2xl flex-col items-center justify-center px-5 py-24 text-center">
      <Logo size="lg" />
      <h1 className="section-title mt-12">This page does not exist</h1>
      <p className="mt-5 text-base leading-relaxed text-zinc-400">The link may be old, or the address may have a typo.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-ghost">
          Go to the homepage
        </Link>
        <Link href="/work" className="btn-ghost">
          See our work
        </Link>
      </div>
    </main>
  );
}
