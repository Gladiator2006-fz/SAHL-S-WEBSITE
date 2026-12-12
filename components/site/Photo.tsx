import fs from 'node:fs';
import path from 'node:path';

// A photo slot. At build time it looks for public/photos/<name>.webp|.jpg|.jpeg|.png and shows it.
// Without a file: `fallback="aura"` draws the iridescent orb with Sahl's initials (the hero), and any
// other slot renders nothing, so the page never shows an empty frame. Drop a file in, rebuild, done.

const EXT = ['webp', 'jpg', 'jpeg', 'png', 'avif'];

export function findPhoto(name: string): string | null {
  for (const ext of EXT) {
    const file = path.join(process.cwd(), 'public', 'photos', `${name}.${ext}`);
    if (fs.existsSync(file)) return `/photos/${name}.${ext}`;
  }
  return null;
}

export default function Photo({ name, alt, className = '', fallback, priority = false }: {
  name: string;
  alt: string;
  className?: string;
  fallback?: 'aura';
  priority?: boolean;
}) {
  const src = findPhoto(name);
  if (src) {
    return (
      <div className={`photo ${className}`}>
        <img src={src} alt={alt} loading={priority ? 'eager' : 'lazy'} decoding="async" fetchPriority={priority ? 'high' : 'auto'} />
      </div>
    );
  }
  if (fallback !== 'aura') return null;
  return (
    <div className={`photo photo--aura ${className}`} aria-hidden="true">
      <span className="photo__initials">SA</span>
    </div>
  );
}
