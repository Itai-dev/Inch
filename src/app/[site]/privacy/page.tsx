import type { Metadata } from 'next'
import { Fill, H, Hebrew, LegalPage, List, P } from '@/components/legal/Legal'
import { DEMO_CONTACT } from '@/lib/copy'
import { singletonId, sitePath, SITES, type Site } from '@/lib/sites'
import { sanityFetch } from '@/sanity/lib/client'
import { SITE_SETTINGS_QUERY } from '@/sanity/lib/queries'
import type { SiteSettings } from '@/sanity/lib/types'

export async function generateMetadata({ params }: PageProps<'/[site]/privacy'>): Promise<Metadata> {
  const site = (await params).site as Site
  return { title: 'Privacy', description: `Privacy policy — ${SITES[site].brand}`, alternates: { canonical: sitePath(site, '/privacy') } }
}

/**
 * Privacy policy, written from what the site actually collects (the application form, shared
 * selections, the browser's own storage, the hosting's logs), with the Israeli Privacy Protection
 * Law in mind. Not legal advice: INCH” should have it read by their lawyer.
 * TODO (INCH”): the details marked [Fill] — legal name and number, address, how long applications are kept.
 */
export default async function PrivacyPage({ params }: PageProps<'/[site]/privacy'>) {
  const site = (await params).site as Site
  const { brand } = SITES[site]
  const s = await sanityFetch<SiteSettings | null>(SITE_SETTINGS_QUERY, { id: singletonId('siteSettings', site) }, null, ['siteSettings'])
  const email = s?.email || DEMO_CONTACT.email
  const mail = (
    <a href={`mailto:${email}`} className="underline" dir="ltr">
      {email}
    </a>
  )
  const apply = (
    <a href={sitePath(site, '/apply')} className="underline">
      Become a model
    </a>
  )

  return (
    <LegalPage title="Privacy" titleHe="מדיניות פרטיות" updated={<Fill>date</Fill>}>
      <P>
        This policy explains what personal information {brand} Model Management collects through this website, why, and what you can ask us to do with it. The site is run by{' '}
        <Fill>legal name of the company and company number</Fill>, <Fill>registered address</Fill> (“we”). The INCH” (women) and DOT. (men) sites are run by the same company and
        follow this policy.
      </P>

      <H>When you apply to become a model</H>
      <P>The application form ({apply}) asks for:</P>
      <List
        items={[
          'your name, date of birth, email and phone number;',
          'your height, sizes, hair and eye colour, and, if you choose, your Instagram and a note about your experience;',
          'four photos of you (portrait, medium, full body and profile);',
          'for applicants under 18, a parent or guardian’s name, phone number and consent.',
        ]}
      />
      <P>
        You are not required by law to give us this information, but without it we cannot consider your application. We use it only to review your application, to contact you
        about it, and, if we offer to represent you, to start working together. We do not sell it and do not use it for advertising.
      </P>
      <P>
        Applications are kept for <Fill>how long, e.g. 12 months</Fill> and then deleted, unless we start working together. If you apply more than twice in three months, the
        extra applications are not kept.
      </P>

      <H>When you contact us or send a selection</H>
      <P>
        If you email or call us, we use your details to answer you. If you send us a selection of models from the site, we keep the selection with the title and note you added,
        so we can prepare your booking.
      </P>

      <H>What your browser keeps</H>
      <P>
        The site uses no advertising or tracking cookies and no analytics. Your browser keeps a few settings on your own device (your selection of models, the list or grid view,
        whether the intro has played) so the site remembers them between pages. You can clear them at any time in your browser.
      </P>

      <H>Who handles the information for us</H>
      <P>We use trusted service providers to run the site, and they handle the information only on our behalf:</P>
      <List
        items={[
          'Vercel, which hosts the website (it keeps short technical logs, such as IP addresses, to keep the site secure);',
          'Sanity, where applications and selections are stored;',
          'Resend, which delivers application emails to our team;',
          <Fill key="mail">our email provider, e.g. Google Workspace</Fill>,
        ]}
      />
      <P>
        Some of these providers store information on servers outside Israel, under safeguards that protect it. We share your information with no one else, except where the law
        requires it.
      </P>

      <H>Your rights</H>
      <P>
        You may ask to see the information we hold about you, to correct it, or to delete it, and you may withdraw your application at any time. Write to us at {mail} and we
        will reply as soon as we can.
      </P>

      <H>Security</H>
      <P>We use reasonable measures to protect your information, and only the people at the agency who need it can see it.</P>

      <H>Changes</H>
      <P>If we change this policy we will update this page and the date at the top.</P>

      <Hebrew title="מדיניות פרטיות" updated={<Fill>תאריך</Fill>}>
        <P>
          מדיניות זו מסבירה איזה מידע אישי {brand} Model Management אוספת באתר, לשם מה, ומה אפשר לבקש מאיתנו לעשות בו. את האתר מפעילה{' '}
          <Fill>שם החברה ומספר ח״פ</Fill>, <Fill>כתובת רשומה</Fill> (“אנחנו”). האתרים INCH” (נשים) ו-DOT. (גברים) מופעלים על ידי אותה חברה ופועלים לפי מדיניות זו.
        </P>

        <H>הרשמה לסוכנות</H>
        <P>טופס ההרשמה מבקש:</P>
        <List
          items={[
            'שם, תאריך לידה, דוא״ל וטלפון;',
            'גובה, מידות, צבע שיער ועיניים, ואם תרצו גם אינסטגרם והערה על הניסיון שלכם;',
            'ארבע תמונות (פורטרט, מדיום, גוף מלא ופרופיל);',
            'למועמדים מתחת לגיל 18: שם וטלפון של הורה או אפוטרופוס, והסכמתו.',
          ]}
        />
        <P>
          אין חובה חוקית למסור את המידע, אבל בלעדיו לא נוכל לבחון את המועמדות. אנחנו משתמשים בו רק כדי לבחון את המועמדות, ליצור איתכם קשר לגביה, ואם נציע לייצג אתכם, כדי להתחיל
          לעבוד יחד. איננו מוכרים את המידע ואיננו משתמשים בו לפרסום.
        </P>
        <P>
          מועמדויות נשמרות <Fill>כמה זמן, למשל 12 חודשים</Fill> ואז נמחקות, אלא אם התחלנו לעבוד יחד. הרשמה יותר מפעמיים בשלושה חודשים אינה נשמרת.
        </P>

        <H>פנייה אלינו ושליחת בחירה</H>
        <P>אם תכתבו או תתקשרו אלינו, נשתמש בפרטים כדי לענות לכם. אם תשלחו לנו בחירת דוגמניות מהאתר, נשמור אותה עם הכותרת וההערה שהוספתם, כדי להכין את ההזמנה.</P>

        <H>מה הדפדפן שומר</H>
        <P>
          האתר אינו משתמש בעוגיות פרסום או מעקב ואינו משתמש בכלי אנליטיקה. הדפדפן שומר במכשיר שלכם כמה הגדרות (בחירת הדוגמניות, תצוגת רשימה או גריד, האם הפתיח כבר הוצג) כדי
          שהאתר יזכור אותן בין העמודים. אפשר למחוק אותן בכל עת בהגדרות הדפדפן.
        </P>

        <H>מי מטפל במידע עבורנו</H>
        <P>אנחנו נעזרים בספקי שירות כדי להפעיל את האתר, והם מטפלים במידע רק בשמנו:</P>
        <List
          items={[
            'Vercel, שמארחת את האתר (ושומרת לזמן קצר נתונים טכניים, כמו כתובות IP, לשמירה על אבטחת האתר);',
            'Sanity, שבה נשמרות המועמדויות והבחירות;',
            'Resend, ששולחת את הודעות ההרשמה לצוות שלנו;',
            <Fill key="mail">ספק הדוא״ל שלנו, למשל Google Workspace</Fill>,
          ]}
        />
        <P>חלק מהספקים שומרים מידע בשרתים מחוץ לישראל, באמצעים שמגינים עליו. איננו מעבירים את המידע לאף אחד אחר, אלא אם החוק מחייב זאת.</P>

        <H>הזכויות שלכם</H>
        <P>אפשר לבקש לעיין במידע שאנחנו מחזיקים עליכם, לתקן אותו או למחוק אותו, ואפשר לבטל מועמדות בכל עת. כתבו לנו לכתובת {mail} ונשיב בהקדם.</P>

        <H>אבטחה</H>
        <P>אנחנו נוקטים אמצעים סבירים כדי להגן על המידע, ורק האנשים בסוכנות שזקוקים לו יכולים לראות אותו.</P>

        <H>שינויים</H>
        <P>אם נשנה את המדיניות, נעדכן את העמוד הזה ואת התאריך שבראשו.</P>
      </Hebrew>
    </LegalPage>
  )
}
