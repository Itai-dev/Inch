import type { Metadata } from 'next'
import { COMPANY, LegalPage, mailLink } from '@/components/legal/LegalPage'

export const metadata: Metadata = { title: 'Accessibility Statement' }

export default function Page() {
  return (
    <LegalPage
      title="Accessibility Statement"
      intro={
        <>
          <p>{COMPANY}, is committed to providing an accessible and inclusive experience for all visitors.</p>
          <p>We believe in equal access, diversity and inclusion, and strive to make our website and services accessible to the widest possible audience.</p>
        </>
      }
      sections={[
        {
          title: 'Our Commitment',
          body: (
            <>
              <p>We recognise the importance of accessibility and aim to continuously improve the usability and accessibility of our website and services.</p>
              <p>We are committed to making reasonable efforts to identify and address accessibility barriers wherever possible.</p>
            </>
          ),
        },
        {
          title: 'Website Accessibility',
          body: (
            <>
              <p>Our website incorporates the following features to support accessibility:</p>
              <ul>
                <li>Clear and consistent website navigation.</li>
                <li>Colour contrast designed to improve readability.</li>
                <li>Responsive layouts adapted to different devices and screen sizes.</li>
              </ul>
              <p>We acknowledge that our website is not yet fully accessible. Certain features, including keyboard navigation, screen reader compatibility, image descriptions and online forms, may have accessibility limitations.</p>
            </>
          ),
        },
        {
          title: 'Visual Content',
          body: (
            <>
              <p>As a modelling agency, our website primarily features photographic and visual content, including model portfolios, editorial work and commercial campaigns.</p>
              <p>Descriptive alternative text is currently unavailable for images featured on our website.</p>
              <p>If you require a description, additional information or assistance regarding any visual content, please contact us and we will make reasonable efforts to provide an accessible alternative.</p>
            </>
          ),
        },
        {
          title: 'Model Applications',
          body: (
            <>
              <p>We aim to make our application process accessible to everyone interested in joining our agency.</p>
              <p>If you experience any difficulty completing our online application form or submitting materials through our website, you may submit your application directly by email to {mailLink}.</p>
            </>
          ),
        },
        {
          title: 'Third-Party Content',
          body: (
            <>
              <p>Our website may contain links to external websites, social media platforms and third-party services.</p>
              <p>While we encourage accessibility across all digital platforms, we have limited control over the accessibility of content and services provided by external parties.</p>
            </>
          ),
        },
        {
          title: 'Ongoing Improvements',
          body: (
            <>
              <p>Accessibility is an ongoing process. We welcome feedback and strive to improve the accessibility of our website and services wherever reasonably possible.</p>
              <p>We will make reasonable efforts to review reported accessibility issues and address them within our capabilities.</p>
            </>
          ),
        },
        {
          title: 'Meetings & Physical Accessibility',
          body: (
            <>
              <p>Our agency operates on an appointment-only basis and does not offer walk-in appointments.</p>
              <p>Meetings with prospective models are arranged by invitation following an initial review of submitted applications.</p>
              <p>Individuals requiring specific accessibility arrangements are encouraged to contact us in advance of their scheduled meeting.</p>
              <p>We will make reasonable efforts to accommodate individual accessibility needs, provide relevant information regarding the meeting location and, where necessary and feasible, arrange an accessible alternative location or a remote meeting.</p>
            </>
          ),
        },
        {
          title: 'Accessibility Enquiries & Feedback',
          body: (
            <>
              <p>If you encounter an accessibility issue, require assistance or wish to share suggestions regarding the accessibility of our website or services, please contact us.</p>
              <p>Where possible, please include the following information:</p>
              <ul>
                <li>A description of the accessibility issue.</li>
                <li>The relevant page or URL.</li>
                <li>The device and browser used.</li>
                <li>Any assistive technology used, where relevant.</li>
              </ul>
              <p>We will make reasonable efforts to respond to your enquiry and provide an appropriate solution as promptly as possible.</p>
            </>
          ),
        },
      ]}
      footer={
        <>
          <p className="font-bold">Inch” MODELS LTD</p>
          <p>Accessibility Contact: Nir</p>
          <p>Email: {mailLink}</p>
          <p>
            Phone:{' '}
            <a href="tel:+972509070055" className="ink-line font-bold">
              +972 50 907 0055
            </a>
          </p>
          <p>Israel</p>
          <p className="mt-4 opacity-60">Last updated December 2026</p>
        </>
      }
    />
  )
}
