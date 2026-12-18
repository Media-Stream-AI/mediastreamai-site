import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="page-head" style={{ minHeight: '60vh' }}>
      <div className="wrap">
        <div className="eyebrow">404</div>
        <h1>Page not found.</h1>
        <p className="lede">The page you requested does not exist or has moved.</p>
        <div className="actions">
          <Link className="btn" href="/">Home</Link>
          <Link className="btn ghost" href="/modular-systems">Modular systems</Link>
        </div>
      </div>
    </section>
  );
}
