import 'lenis/dist/lenis.css';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { SmoothScroll } from '@/components/shared/SmoothScroll';
import { CustomCursor } from '@/components/shared/CustomCursor';
import { WhatsAppFloatingButton } from '@/components/shared/WhatsAppFloatingButton';

/** Navigation, footer and scroll engine of the main site. The tours section does not load any of it. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <SmoothScroll>
      <CustomCursor />
      <Navbar />
      <main className="flex-1 relative z-10">{children}</main>
      <WhatsAppFloatingButton />
      <Footer />
    </SmoothScroll>
  );
}
