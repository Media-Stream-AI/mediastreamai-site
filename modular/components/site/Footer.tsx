import Link from 'next/link';
import { SITE } from '@/lib/site/config';
import { P11 } from '@/lib/spec/p11';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <img src="/brand/msai-modular-logo-light.webp" alt="MSAI Modular" width={170} height={34} style={{ height: 34, width: 'auto', marginBottom: 16 }} />
            <p className="small muted" style={{ maxWidth: 340 }}>
              Factory-built power, compute and cooling for AI infrastructure. MSAI Modular is a brand of {SITE.legalName}.
            </p>
          </div>
          <div>
            <h4>Platform</h4>
            <ul>
              <li><Link href="/modular-systems">Modular systems</Link></li>
              <li><Link href="/products/gpu-pod">GPU POD</Link></li>
              <li><Link href="/products/power-pod">Power POD</Link></li>
              <li><Link href="/products/cooling-pod">Cooling POD</Link></li>
              <li><Link href="/products/sofc">SOFC Generation</Link></li>
              <li><Link href="/explorer">3D Explorer</Link></li>
              <li><Link href="/configurator">Configurator</Link></li>
            </ul>
          </div>
          <div>
            <h4>Technical</h4>
            <ul>
              <li><Link href="/engineering">Engineering</Link></li>
              <li><Link href="/sustainability">Sustainability</Link></li>
              <li><Link href="/deployment">Deployment</Link></li>
              <li><Link href="/sentinel">MOTHER SENTINEL</Link></li>
              <li><Link href="/resources">Datasheets</Link></li>
            </ul>
          </div>
          <div>
            <h4>Company</h4>
            <ul>
              <li><Link href="/about">About</Link></li>
              <li><Link href="/contact">Request a proposal</Link></li>
              <li><a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a></li>
              <li><a href={SITE.groupUrl}>Media Stream AI</a></li>
              <li><Link href="/privacy">Privacy</Link></li>
            </ul>
          </div>
        </div>
        <div className="footer-base">
          <span>© {new Date().getFullYear()} {SITE.legalName}. MSAI® and MSAI Modular are brands of {SITE.legalName}.</span>
          <span className="mono">Design basis {P11.revision} · No tracking cookies</span>
        </div>
      </div>
    </footer>
  );
}
