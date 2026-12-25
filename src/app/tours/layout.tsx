import { LogoIcon } from '@/components/shared/Logo';
import { mainSite, TOUR_SERVICE } from '@/lib/site';
import './tours.css';

const contactHref = mainSite(`/contact?service=${encodeURIComponent(TOUR_SERVICE)}`);

/** Deliberately light: no scroll engine, no GSAP, no mega-menu. Links are plain anchors because they leave this host. */
export default function ToursLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="tours flex min-h-screen flex-col">
      <header className="absolute inset-x-0 top-0 z-20">
        <div className="mx-auto flex h-20 max-w-[90rem] items-center justify-between gap-4 px-5 sm:px-8">
          <a href={mainSite('/')} className="flex items-center gap-3 whitespace-nowrap text-lg font-semibold tracking-tight">
            <LogoIcon size={34} />
            Arclyn Studio
          </a>
          <nav className="flex items-center gap-7 text-[15px]" aria-label="Tours">
            <a href={mainSite('/work')} className="hidden py-2 hover:underline hover:underline-offset-4 sm:block">
              Other work
            </a>
            <a href={contactHref} className="t-btn t-btn-line t-btn-sm hidden sm:inline-flex">
              Commission a tour
            </a>
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-[var(--t-line)]">
        <div className="mx-auto flex max-w-[90rem] flex-col gap-4 px-5 py-8 text-[15px] text-[var(--t-dim)] sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>© {new Date().getFullYear()} Arclyn Studio</p>
          <ul className="flex flex-wrap gap-x-7 gap-y-2">
            <li><a href={mainSite('/')} className="inline-block py-2 hover:text-[var(--t-ink)]">Main site</a></li>
            <li><a href={mainSite('/about')} className="inline-block py-2 hover:text-[var(--t-ink)]">About</a></li>
            <li><a href="https://instagram.com/arclyn_studio" target="_blank" rel="noopener noreferrer" className="inline-block py-2 hover:text-[var(--t-ink)]">Instagram</a></li>
          </ul>
        </div>
      </footer>
    </div>
  );
}
