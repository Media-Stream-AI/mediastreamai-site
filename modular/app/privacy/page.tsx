import type { Metadata } from 'next';
import { PageHead } from '@/components/site/blocks';
import { SITE } from '@/lib/site/config';

export const metadata: Metadata = {
  title: 'Privacy notice',
  description: 'How MSAI Modular handles personal data submitted through modular.mediastreamai.com.',
  alternates: { canonical: '/privacy' },
};

export default function Page() {
  return (
    <>
      <PageHead eyebrow="Privacy" title="Privacy notice." lede="How we handle information submitted through this website." />
      <section className="section">
        <div className="wrap prose">
          <h2>Controller</h2>
          <p>{SITE.legalName} is the controller for personal data submitted through modular.mediastreamai.com. Contact: <a href={`mailto:${SITE.privacyEmail}`}>{SITE.privacyEmail}</a>.</p>
          <h2>What we collect</h2>
          <p>When you request a proposal we collect the details you enter: name, work email, organisation, and optionally role, country, telephone, capacity, timeline, project description and any configurator summary you attach. We also record the submission time, your browser user agent and a one-way hash of your IP address for abuse prevention.</p>
          <h2>Why, and the lawful basis</h2>
          <p>We use these details to respond to your enquiry and to prepare a proposal, relying on your consent and on our legitimate interest in responding to business enquiries. We do not sell your data or use it for automated decision-making.</p>
          <h2>Where it is held</h2>
          <p>Enquiries are stored on MSAI-operated infrastructure and passed to the MSAI Sales Platform for follow-up. Access is restricted to staff who need it.</p>
          <h2>Retention</h2>
          <p>Enquiries that do not lead to an engagement are deleted or anonymised within 24 months. You can ask us to delete your enquiry sooner.</p>
          <h2>Cookies and analytics</h2>
          <p>This site does not set tracking cookies or use analytics or advertising services. Browser storage is used only to carry a configurator summary to the enquiry form during your visit.</p>
          <h2>Your rights</h2>
          <p>Under UK GDPR you may request access to, correction or deletion of your data, object to or restrict processing, and withdraw consent at any time by contacting {SITE.privacyEmail}. You may also complain to the Information Commissioner&apos;s Office (ico.org.uk).</p>
        </div>
      </section>
    </>
  );
}
