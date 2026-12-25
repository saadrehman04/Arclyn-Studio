import { Mona_Sans } from 'next/font/google';
import { LogoIcon } from '@/components/shared/Logo';
import { mainSite, TOUR_SERVICE } from '@/lib/site';
import './tours.css';

const mona = Mona_Sans({ subsets: ['latin'], axes: ['wdth'], variable: '--font-mona', display: 'swap' });

const contactHref = mainSite(`/contact?service=${encodeURIComponent(TOUR_SERVICE)}`);

/** Links are plain anchors because they leave this host. The shot sets data-tone as it runs. */
export default function ToursLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`tours ${mona.variable}`} data-tone="drawing">
      <header className="t-bar">
        <a href={mainSite('/')} className="t-brand">
          <LogoIcon size={32} />
          Arclyn Studio
        </a>
        <nav aria-label="Tours">
          <a href={mainSite('/work')} className="t-link">Other work</a>
          <a href={contactHref} className="t-btn t-btn-line t-btn-sm">Commission a tour</a>
        </nav>
      </header>

      <main>{children}</main>

      <footer className="t-foot">
        <p>© {new Date().getFullYear()} Arclyn Studio</p>
        <ul>
          <li><a href={mainSite('/')} className="t-link">Main site</a></li>
          <li><a href={mainSite('/about')} className="t-link">About</a></li>
          <li><a href="https://instagram.com/arclyn_studio" target="_blank" rel="noopener noreferrer" className="t-link">Instagram</a></li>
        </ul>
      </footer>
    </div>
  );
}
