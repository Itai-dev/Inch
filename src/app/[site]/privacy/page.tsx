import type { Metadata } from 'next'
import { COMPANY, LegalPage, mailLink } from '@/components/legal/LegalPage'

export const metadata: Metadata = { title: 'Privacy Policy' }

export default function Page() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro={
        <p>
          {COMPANY}, respects your privacy and is committed to protecting your personal information. This Privacy Policy explains how we collect, use, store and share information when you visit our website, contact us or apply for representation.
        </p>
      }
      sections={[
        {
          title: 'Information We Collect',
          body: (
            <>
              <p>We may collect personal information that you voluntarily provide through our website, including your name, date of birth, contact details, location, physical measurements, photographs, videos, social media profiles and any additional information submitted as part of an application or enquiry.</p>
              <p>We may also collect certain technical information, including your IP address, browser type, device information and website usage data.</p>
            </>
          ),
        },
        {
          title: 'How We Use Your Information',
          body: (
            <>
              <p>We may use your personal information to:</p>
              <ul>
                <li>Review and evaluate applications for representation.</li>
                <li>Respond to enquiries and communicate with you.</li>
                <li>Identify potential modelling and professional opportunities.</li>
                <li>Manage and develop our relationships with models, clients and international partners.</li>
                <li>Maintain, improve and secure our website.</li>
                <li>Comply with applicable legal obligations.</li>
              </ul>
              <p>Providing personal information is voluntary. However, failure to provide certain information may prevent us from reviewing your application or responding to your enquiry.</p>
            </>
          ),
        },
        {
          title: 'Model Applications',
          body: (
            <>
              <p>All photographs, videos and personal information submitted through our application process are treated as confidential and used for professional evaluation and representation purposes.</p>
              <p>Submitting an application does not guarantee representation or create a contractual relationship with Inch” MODELS LTD.</p>
              <p>We will not publish application materials on our website or social media channels without appropriate permission.</p>
            </>
          ),
        },
        {
          title: 'Sharing of Information',
          body: (
            <>
              <p>Where necessary for our professional activities, we may share relevant personal information with trusted international modelling agencies, clients, casting directors, production companies and service providers.</p>
              <p>We may also disclose information where required by law or necessary to protect our legal rights.</p>
              <p>We do not sell personal information to third parties.</p>
            </>
          ),
        },
        {
          title: 'International Data Transfers',
          body: (
            <>
              <p>Due to the international nature of our business, personal information may be transferred to and processed in countries outside your country of residence.</p>
              <p>Where such transfers occur, we take appropriate measures to protect your personal information in accordance with applicable data protection laws.</p>
            </>
          ),
        },
        {
          title: 'Minors',
          body: (
            <>
              <p>Applicants under the age of 18 must obtain permission from a parent or legal guardian before submitting personal information, photographs or other materials through our website.</p>
              <p>We may request confirmation of parental or legal guardian consent before proceeding with an application.</p>
            </>
          ),
        },
        {
          title: 'Cookies',
          body: (
            <>
              <p>Our website may use cookies and similar technologies to ensure proper functionality, improve the browsing experience and analyse website traffic.</p>
              <p>You may manage or disable cookies through your browser settings. Disabling certain cookies may affect the functionality of the website.</p>
            </>
          ),
        },
        {
          title: 'Data Retention & Security',
          body: (
            <>
              <p>We retain personal information only for as long as reasonably necessary to fulfil the purposes for which it was collected or to comply with applicable legal obligations.</p>
              <p>We implement reasonable technical and organisational measures to protect personal information against unauthorised access, loss, misuse or disclosure.</p>
            </>
          ),
        },
        {
          title: 'Your Rights',
          body: (
            <>
              <p>Subject to applicable law, you may have the right to access your personal information, request its correction or deletion, object to or restrict its processing, and withdraw your consent where processing is based on consent.</p>
              <p>To exercise any of these rights, please contact us using the details below.</p>
            </>
          ),
        },
        {
          title: 'Third-Party Links',
          body: <p>Our website may contain links to third-party websites and social media platforms. We are not responsible for the privacy practices or content of these external websites.</p>,
        },
        {
          title: 'Changes to This Policy',
          body: <p>We may update this Privacy Policy from time to time. Any changes will be published on this page with an updated effective date.</p>,
        },
        {
          title: 'Contact',
          body: <p>If you have any questions regarding this Privacy Policy or the processing of your personal information, please contact us.</p>,
        },
      ]}
      footer={
        <>
          <p className="font-bold">Inch” MODELS LTD</p>
          <p>Israel</p>
          <p>{mailLink}</p>
          <p className="mt-4 opacity-60">Last updated December 2026</p>
        </>
      }
    />
  )
}
