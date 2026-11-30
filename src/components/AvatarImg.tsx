import React, { useEffect, useState } from 'react';
import { User } from 'lucide-react';

interface AvatarImgProps {
  src: string;
  alt: string;
  fullName?: string;
  className?: string;
}

export function AvatarImg({ src, alt, fullName, className = 'w-8 h-8' }: AvatarImgProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const initials = (fullName || alt || '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  if (!src || failed) {
    return (
      <div
        aria-label={alt}
        className={`${className} rounded-full bg-gradient-to-br from-violet-600/25 to-emerald-500/20 border border-slate-200 dark:border-zinc-700 flex items-center justify-center text-xs font-semibold text-violet-700 dark:text-violet-300 shrink-0 select-none`}
      >
        {initials || <User className="w-1/2 h-1/2" />}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} rounded-full object-cover border border-slate-200 dark:border-zinc-700 shrink-0`}
    />
  );
}
