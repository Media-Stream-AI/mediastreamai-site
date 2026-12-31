// components/site/GlobalNav.tsx
//
// MSAI Global primary navigation. A sticky bar with a single full-width
// mega-menu panel that swaps content for whichever division (or Company) is
// active. Everything is driven by lib/divisions.ts so the nav can never drift
// from the division pages it links to.
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { Menu, X, ChevronDown, ArrowUpRight, Plus, Minus } from 'lucide-react';
import { DIVISIONS, ACCENT, type Division } from '@/lib/divisions';

const COMPANY: { label: string; href: string; external?: boolean }[] = [
  { label: 'About MSAI Global', href: '/' },
  { label: 'Sovereignty & sustainability', href: '/compliance' },
  { label: 'Compliance & transparency', href: '/compliance' },
  { label: 'Careers', href: '/careers' },
  { label: 'News & research', href: '/blog' },
  { label: 'Contact', href: '/contact' },
];

const SIGN_IN = 'https://cloud.mediastreamai.com';

export default function GlobalNav() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string | null>(null); // division id | 'company'
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && (setActive(null), setMobileOpen(false));
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Lock scroll while the mobile sheet is open.
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  const openMenu = (id: string) => { if (closeTimer.current) clearTimeout(closeTimer.current); setActive(id); };
  const scheduleClose = () => { closeTimer.current = setTimeout(() => setActive(null), 120); };

  const activeDivision = DIVISIONS.find((d) => d.id === active);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 border-b ${
        scrolled || active ? 'bg-night/95 backdrop-blur border-hair' : 'bg-transparent border-transparent'
      }`}
      onMouseLeave={scheduleClose}
    >
      <div className="container-custom">
        <div className="flex items-center justify-between h-16 lg:h-[72px] gap-4">
          {/* Wordmark */}
          <Link href="/" className="flex items-center gap-2.5 flex-shrink-0" aria-label="MSAI Global — home" onMouseEnter={() => openMenu('')}>
            <span className="relative inline-flex h-8 w-8 items-center justify-center rounded-md bg-gradient-to-br from-electric via-iris to-cyan">
              {/* Chevron motif echoing the MSAI mark. */}
              <span className="flex gap-[2px]" aria-hidden>
                <i className="block h-3.5 w-[3px] -skew-x-[18deg] bg-night/90" />
                <i className="block h-3.5 w-[3px] -skew-x-[18deg] bg-night/60" />
                <i className="block h-3.5 w-[3px] -skew-x-[18deg] bg-night/30" />
              </span>
            </span>
            <span className="leading-none">
              <span className="block font-display text-xl tracking-tight text-mist">MSAI<span className="text-electric"> GLOBAL</span></span>
              <span className="block text-[9.5px] tracking-[0.22em] text-muted">BUILDING THE FUTURE OF INTELLIGENCE</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-1 text-[13px] xl:text-sm" aria-label="Primary">
            {DIVISIONS.map((d) => (
              <button
                key={d.id}
                className={`flex items-center gap-1 px-3 py-2 rounded-lg transition-colors ${active === d.id ? 'text-mist bg-white/5' : 'text-muted hover:text-mist'}`}
                onMouseEnter={() => openMenu(d.id)}
                onFocus={() => openMenu(d.id)}
                aria-expanded={active === d.id}
              >
                {d.nav}
              </button>
            ))}
            <button
              className={`flex items-center gap-1 px-3 py-2 rounded-lg transition-colors ${active === 'company' ? 'text-mist bg-white/5' : 'text-muted hover:text-mist'}`}
              onMouseEnter={() => openMenu('company')}
              onFocus={() => openMenu('company')}
              aria-expanded={active === 'company'}
            >
              Company <ChevronDown className="h-3.5 w-3.5" />
            </button>
          </nav>

          {/* Persistent commercial actions */}
          <div className="hidden lg:flex items-center gap-2 xl:gap-3 flex-shrink-0" onMouseEnter={() => openMenu('')}>
            <Link href="/pricing" className="text-[13px] xl:text-sm text-muted hover:text-mist transition-colors px-2">Offers</Link>
            <a href={SIGN_IN} target="_blank" rel="noopener noreferrer" className="text-[13px] xl:text-sm text-muted hover:text-mist transition-colors px-2">Sign in</a>
            <Link href="/contact" className="btn-glow text-[13px] xl:text-sm px-4 py-2">Contact sales</Link>
          </div>

          {/* Mobile toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 -mr-2 text-mist"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* ───────── Desktop mega-menu panel ───────── */}
      {activeDivision && (
        <div className="hidden lg:block border-t border-hair bg-night-800/98 backdrop-blur" onMouseEnter={() => openMenu(activeDivision.id)}>
          <MegaPanel division={activeDivision} />
        </div>
      )}
      {active === 'company' && (
        <div className="hidden lg:block border-t border-hair bg-night-800/98 backdrop-blur" onMouseEnter={() => openMenu('company')}>
          <div className="container-custom py-8">
            <div className="grid grid-cols-3 gap-8 max-w-3xl">
              {COMPANY.map((c) => (
                <Link key={c.label} href={c.href} className="text-sm text-muted hover:text-mist transition-colors">{c.label}</Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ───────── Mobile sheet ───────── */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 top-16 z-40 bg-night overflow-y-auto">
          <div className="container-custom py-6 space-y-1">
            {DIVISIONS.map((d) => {
              const open = mobileSection === d.id;
              return (
                <div key={d.id} className="border-b border-hair/60">
                  <button
                    className="flex w-full items-center justify-between py-4 text-left text-mist"
                    onClick={() => setMobileSection(open ? null : d.id)}
                    aria-expanded={open}
                  >
                    <span className="flex items-center gap-3">
                      <span className={`h-2 w-2 rounded-full ${ACCENT[d.accent].dot}`} />
                      <span className="font-medium">{d.nav}</span>
                    </span>
                    {open ? <Minus className="h-4 w-4 text-muted" /> : <Plus className="h-4 w-4 text-muted" />}
                  </button>
                  {open && (
                    <div className="pb-4 pl-5 space-y-2.5">
                      {d.products.map((p) => (
                        <Link key={p.label} href={p.href} onClick={() => setMobileOpen(false)}
                          target={p.external ? '_blank' : undefined} rel={p.external ? 'noopener noreferrer' : undefined}
                          className="flex items-center gap-1.5 text-sm text-muted hover:text-mist">
                          {p.label} {p.external && <ArrowUpRight className="h-3.5 w-3.5" />}
                        </Link>
                      ))}
                      <Link href={d.cta.href} onClick={() => setMobileOpen(false)} className={`inline-block pt-1 text-sm ${ACCENT[d.accent].text}`}>
                        {d.cta.label} →
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}
            <div className="pt-4 space-y-2.5">
              {COMPANY.map((c) => (
                <Link key={c.label} href={c.href} onClick={() => setMobileOpen(false)} className="block py-2 text-sm text-muted">{c.label}</Link>
              ))}
            </div>
            <div className="pt-4 flex flex-col gap-3">
              <a href={SIGN_IN} target="_blank" rel="noopener noreferrer" className="btn-ghost text-center">Sign in</a>
              <Link href="/contact" onClick={() => setMobileOpen(false)} className="btn-glow text-center">Contact sales</Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

/** The content of one division's mega-menu: products, platforms and a featured
 *  render with the division's primary call to action. */
function MegaPanel({ division: d }: { division: Division }) {
  const a = ACCENT[d.accent];
  return (
    <div className="container-custom py-8">
      <div className="grid grid-cols-12 gap-8">
        {/* Intro + CTA */}
        <div className="col-span-3">
          <div className="flex items-center gap-2">
            <span className={`h-2.5 w-2.5 rounded-full ${a.dot}`} />
            <span className="font-display text-lg text-mist">{d.name}</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted">{d.blurb}</p>
          <Link href={d.cta.href} className={`mt-5 inline-flex items-center gap-1.5 text-sm font-medium ${a.text}`}>
            {d.cta.label} <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Products */}
        <div className="col-span-5">
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted/70 mb-3">Products & solutions</p>
          <div className="grid grid-cols-1 gap-1">
            {d.products.map((p) => (
              <Link
                key={p.label}
                href={p.href}
                target={p.external ? '_blank' : undefined}
                rel={p.external ? 'noopener noreferrer' : undefined}
                className="group flex items-start justify-between gap-3 rounded-lg px-3 py-2.5 hover:bg-white/5 transition-colors"
              >
                <span>
                  <span className="flex items-center gap-1.5 text-mist text-[15px]">{p.label}{p.external && <ArrowUpRight className="h-3.5 w-3.5 text-muted" />}</span>
                  {p.note && <span className="block text-xs text-muted">{p.note}</span>}
                </span>
              </Link>
            ))}
          </div>
          {d.platforms.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-hair pt-3">
              {d.platforms.map((pl) => (
                <a key={pl.href} href={pl.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-muted hover:text-mist">
                  {pl.label} <ArrowUpRight className="h-3 w-3" />
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Featured render */}
        <div className="col-span-4">
          <Link href={d.cta.href} className="group block overflow-hidden rounded-xl border border-hair">
            <span className={`relative block aspect-[16/10] ${d.imageTone === 'light' ? 'bg-white' : 'bg-night'}`}>
              <Image src={d.image} alt={d.imageAlt} fill sizes="320px" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
            </span>
          </Link>
          <p className="mt-2 text-xs text-muted">{d.tagline}</p>
        </div>
      </div>
    </div>
  );
}
