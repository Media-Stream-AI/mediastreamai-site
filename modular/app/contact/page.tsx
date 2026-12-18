import type { Metadata } from 'next';
import { PageHead } from '@/components/site/blocks';
import EnquiryForm from '@/components/EnquiryForm';
import { SITE } from '@/lib/site/config';

export const metadata: Metadata = {
  title: 'Request a proposal',
  description: 'Request an MSAI Modular proposal: share your site, power and capacity requirements with the MSAI Modular team.',
  alternates: { canonical: '/contact' },
};

export default function Page() {
  return (
    <>
      <PageHead eyebrow="Request a proposal" title="Tell us about your project." lede="Share your capacity, site and programme. An engineer will review your requirements and respond by email." />
      <section className="section tight">
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div className="card"><EnquiryForm /></div>
          <div className="grid" style={{ gap: 20 }}>
            <div className="card">
              <span className="kicker">What happens next</span>
              <ol className="list small">
                <li>You receive a reference number immediately.</li>
                <li>Your enquiry is stored securely and routed to the MSAI Modular team.</li>
                <li>An engineer reviews your requirements and responds by email.</li>
                <li>Where appropriate, we arrange an NDA and a site study.</li>
              </ol>
            </div>
            <div className="card">
              <span className="kicker">Direct contact</span>
              <p className="small" style={{ marginBottom: 0 }}><a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a></p>
            </div>
            <p className="small muted">We use your details only to respond to your enquiry. No tracking cookies or analytics are used on this site. See the <a href="/privacy">privacy notice</a>.</p>
          </div>
        </div>
      </section>
    </>
  );
}
