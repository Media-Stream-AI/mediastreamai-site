'use client';

// Share this page to socials, with the page's own hero card attached.
//
// The networks below all read Open Graph tags from the URL they are handed, so
// the card people see is whatever `opengraph-image` renders for that route -
// nothing is uploaded and nothing can go stale. LinkedIn is first because
// that is where a data-centre vacancy actually travels.
//
// The URL is resolved on the client from `window.location` when no absolute
// href is passed, so a share still works on preview deploys and on any custom
// domain without the component knowing the site's hostname.

import { useCallback, useEffect, useState } from 'react';

export default function ShareBar({
  url,
  title,
  summary,
  className = '',
  label = 'Share this',
}: {
  /** Absolute URL to share. Falls back to the current page. */
  url?: string;
  title: string;
  summary?: string;
  className?: string;
  label?: string;
}) {
  const [href, setHref] = useState(url ?? '');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!url) setHref(window.location.href.split('#')[0]);
  }, [url]);

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked (insecure context or denied permission): the links
      // beside this button still work, so fail quietly rather than alerting.
    }
  }, [href]);

  // The Web Share sheet is the natural route on a phone and carries the OG
  // card into whatever app the person picks, so it is offered when present.
  const nativeShare = useCallback(async () => {
    try {
      await navigator.share({ title, text: summary, url: href });
    } catch {
      // Cancelled or unsupported - nothing to report.
    }
  }, [href, title, summary]);

  const [canNativeShare, setCanNativeShare] = useState(false);
  useEffect(() => {
    setCanNativeShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function');
  }, []);

  const e = encodeURIComponent;
  const text = summary ? `${title} - ${summary}` : title;

  const targets = [
    {
      name: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${e(href)}`,
    },
    {
      name: 'X',
      href: `https://x.com/intent/tweet?url=${e(href)}&text=${e(text)}`,
    },
    {
      name: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${e(href)}`,
    },
    {
      name: 'WhatsApp',
      href: `https://wa.me/?text=${e(`${text} ${href}`)}`,
    },
    {
      name: 'Email',
      href: `mailto:?subject=${e(title)}&body=${e(`${summary ? summary + '\n\n' : ''}${href}`)}`,
    },
  ];

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <span className="mr-1 text-xs uppercase tracking-[0.18em] text-muted">{label}</span>

      {targets.map((t) => (
        <a
          key={t.name}
          href={t.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Share on ${t.name}`}
          title={`Share on ${t.name}`}
          className="inline-flex h-10 items-center justify-center px-3 rounded-xl border border-hair bg-white/5 text-muted transition-colors hover:border-cyan/40 hover:text-mist"
        >
          {t.name}
        </a>
      ))}

      <button
        type="button"
        onClick={copy}
        aria-label="Copy link"
        title="Copy link"
        className="inline-flex h-10 items-center gap-2 rounded-xl border border-hair bg-white/5 px-3 text-sm text-muted transition-colors hover:border-cyan/40 hover:text-mist"
      >
        {copied ? 'Copied' : 'Copy link'}
      </button>

      {canNativeShare && (
        <button
          type="button"
          onClick={nativeShare}
          aria-label="Share"
          title="Share"
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-hair bg-white/5 px-3 text-sm text-muted transition-colors hover:border-cyan/40 hover:text-mist sm:hidden"
        >
        </button>
      )}
    </div>
  );
}
