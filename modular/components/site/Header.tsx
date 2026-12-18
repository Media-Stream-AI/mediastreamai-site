'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { NAV } from '@/lib/site/config';

export default function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [dd, setDd] = useState(false);
  const [shownPath, setShownPath] = useState(path);
  if (path !== shownPath) {
    // Close menus on navigation (state adjustment during render, per React guidance).
    setShownPath(path);
    setOpen(false);
    setDd(false);
  }
  return (
    <header className="header">
      <div className="wrap">
        <Link href="/" className="brand" aria-label="MSAI Modular home">
          <img src="/brand/msai-modular-logo-light.webp" alt="MSAI Modular" width={150} height={30} />
        </Link>
        <button className="menu-toggle" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen((v) => !v)}>
          {open ? 'CLOSE' : 'MENU'}
        </button>
        <nav id="site-nav" className="nav" data-open={open} aria-label="Primary">
          {NAV.map((item) =>
            'children' in item ? (
              <div className="dropdown" key={item.label} data-open={dd} onMouseEnter={() => setDd(true)} onMouseLeave={() => setDd(false)}>
                <button className="navbtn" aria-expanded={dd} aria-haspopup="true" onClick={() => setDd((v) => !v)}>
                  {item.label} ▾
                </button>
                <div className="dropdown-menu">
                  {item.children.map((c) => (
                    <Link key={c.href} href={c.href} aria-current={path === c.href ? 'page' : undefined}>
                      {c.label}
                      <small>{c.desc}</small>
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <Link key={item.href} href={item.href} aria-current={path === item.href ? 'page' : undefined}>
                {item.label}
              </Link>
            ),
          )}
          <Link href="/contact" className="btn sm">
            Request a proposal
          </Link>
        </nav>
      </div>
    </header>
  );
}
