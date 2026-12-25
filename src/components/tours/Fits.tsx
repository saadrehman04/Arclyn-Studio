import type { CSSProperties } from 'react';

const LOGOS = '/media/logos/v1';

/** A mark with its name beside it, or (wide) a logo that already spells the name. */
interface Logo {
  name: string;
  file: string;
  /** width / height of the file, so the row never moves when it arrives */
  ratio: number;
  /** drawn height against the text beside it, tuned by eye so they look the same size */
  size: number;
  wide?: true;
  /** the resolution the films go out in */
  res?: string;
}

const ROWS: { label: string; logos: Logo[] }[] = [
  {
    label: 'Works on',
    logos: [
      { name: 'Apple', file: 'apple.svg', ratio: 0.81, size: 1.8 },
      { name: 'Safari', file: 'safari.webp', ratio: 1, size: 1.9 },
      { name: 'Android', file: 'android.svg', ratio: 1.71, size: 1.2 },
      { name: 'Chrome', file: 'chrome.svg', ratio: 1, size: 1.75 },
    ],
  },
  {
    label: 'Shared through',
    logos: [{ name: 'WhatsApp', file: 'whatsapp.svg', ratio: 0.99, size: 2 }],
  },
  {
    label: 'Films ready for',
    logos: [
      { name: 'YouTube', file: 'youtube.svg', ratio: 4.41, size: 1.35, wide: true, res: '8K' },
      { name: 'Apple TV', file: 'appletv.svg', ratio: 2.04, size: 1.5, wide: true, res: '4K' },
      { name: 'Instagram', file: 'instagram.svg', ratio: 1, size: 1.75 },
    ],
  },
  {
    label: 'Headset mode available for',
    logos: [
      { name: 'Vision Pro', file: 'apple.svg', ratio: 0.81, size: 1.5 },
      { name: 'Meta Quest', file: 'meta.svg', ratio: 1.51, size: 1.2 },
    ],
  },
  {
    label: 'Built with',
    logos: [
      { name: 'NVIDIA', file: 'nvidia.svg', ratio: 5.22, size: 1.4, wide: true },
      { name: 'Google', file: 'google.svg', ratio: 3.05, size: 1.75, wide: true },
      { name: 'Blender', file: 'blender.svg', ratio: 3.72, size: 1.9, wide: true },
      { name: 'Cloudflare', file: 'cloudflare.svg', ratio: 6.74, size: 1.5, wide: true },
    ],
  },
];

/** What a tour runs on, travels through and is made with. */
export function Fits() {
  return (
    <dl className="t-fits">
      {ROWS.map((row) => (
        <div key={row.label}>
          <dt>{row.label}</dt>
          <dd>
            <ul>
              {row.logos.map((logo, i) => (
                <li key={logo.name} style={{ '--i': i } as CSSProperties}>
                  <img
                    src={`${LOGOS}/${logo.file}`}
                    alt={logo.wide ? logo.name : ''}
                    width={Math.round(logo.ratio * 100)}
                    height={100}
                    style={{ height: `${logo.size}em`, aspectRatio: logo.ratio }}
                    loading="lazy"
                    decoding="async"
                  />
                  {!logo.wide && <span>{logo.name}</span>}
                  {logo.res && <small>{logo.res}</small>}
                </li>
              ))}
            </ul>
          </dd>
        </div>
      ))}
    </dl>
  );
}
