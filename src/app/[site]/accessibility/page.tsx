import type { Metadata } from 'next'
import { Fill, H, Hebrew, LegalPage, List, P } from '@/components/legal/Legal'
import { DEMO_CONTACT } from '@/lib/copy'
import { singletonId, sitePath, SITES, type Site } from '@/lib/sites'
import { sanityFetch } from '@/sanity/lib/client'
import { SITE_SETTINGS_QUERY } from '@/sanity/lib/queries'
import type { SiteSettings } from '@/sanity/lib/types'

export async function generateMetadata({ params }: PageProps<'/[site]/accessibility'>): Promise<Metadata> {
  const site = (await params).site as Site
  return { title: 'Accessibility', description: `Accessibility statement — ${SITES[site].brand}`, alternates: { canonical: sitePath(site, '/accessibility') } }
}

/**
 * Accessibility statement, as the Israeli service-accessibility regulations (2013, reg. 35) ask:
 * what was done (IS 5568, WCAG 2.0 AA), what isn't accessible yet, and who to contact.
 * TODO (INCH”): the details marked [Fill] — the coordinator, the date of the last check, the office.
 */
export default async function AccessibilityPage({ params }: PageProps<'/[site]/accessibility'>) {
  const site = (await params).site as Site
  const { brand } = SITES[site]
  const s = await sanityFetch<SiteSettings | null>(SITE_SETTINGS_QUERY, { id: singletonId('siteSettings', site) }, null, ['siteSettings'])
  const email = s?.email || DEMO_CONTACT.email
  const mail = (
    <a href={`mailto:${email}`} className="underline" dir="ltr">
      {email}
    </a>
  )

  return (
    <LegalPage title="Accessibility" titleHe="הצהרת נגישות" updated={<Fill>date of the last accessibility check</Fill>}>
      <P>
        {brand} Model Management wants everyone to be able to use this website, including people with disabilities. We have worked to make it accessible in line with the
        Israeli Equal Rights for Persons with Disabilities (Service Accessibility Adjustments) Regulations, 2013, and Israeli Standard IS 5568, which is based on the Web
        Content Accessibility Guidelines (WCAG) 2.0 at level AA.
      </P>

      <H>What we have done</H>
      <List
        items={[
          'The site can be used with a keyboard alone. A “Skip to content” link comes first on every page, and the item in focus is outlined.',
          'Pages use proper headings, landmarks and labels, so screen readers (VoiceOver, TalkBack, NVDA) can read them and move through them.',
          'Photos of models carry text alternatives; decorative images are hidden from screen readers.',
          'Text that animates as it appears is read out whole by screen readers.',
          'When your device is set to reduce motion, the site’s animations are switched off and the home page’s videos do not play or move on by themselves.',
          'Text and background colours were chosen for strong contrast, and the text can be enlarged with the browser’s zoom.',
          'The site adapts to phones, tablets, foldables and computers, upright or on their side.',
          'The application form has a label on every field and says in words which field needs attention.',
        ]}
      />

      <H>Tested with</H>
      <P>
        <Fill>browsers and assistive technology used in the last check, e.g. Chrome, Safari, Firefox and Edge on iOS, Android, macOS and Windows, with VoiceOver and the keyboard</Fill>
      </P>

      <H>What may not be fully accessible yet</H>
      <List
        items={[
          'Comp cards (PDF files) are made for printing and may not read well with a screen reader. The same details are on each model’s page.',
          'On the home page, the videos change by themselves unless your device is set to reduce motion.',
          'Some photo credits come from the photographers and may be incomplete.',
        ]}
      />
      <P>We keep working on these. If something on the site is hard for you to use, please tell us: we will fix it, or send you the information another way.</P>

      <H>Our office</H>
      <P>
        <Fill>accessibility of the office or studio, if visitors come: entrance, parking, lift, accessible toilet — or “visitors by appointment only”</Fill>
      </P>

      <H>Accessibility coordinator</H>
      <P>For any question or problem with accessibility, please contact our accessibility coordinator:</P>
      <List
        items={[
          <>Name: <Fill>coordinator’s full name</Fill></>,
          <>Phone: <Fill>coordinator’s phone</Fill></>,
          <>Email: <Fill>coordinator’s email</Fill> or {mail}</>,
          <>Address: <Fill>postal address</Fill></>,
        ]}
      />

      <Hebrew title="הצהרת נגישות" updated={<Fill>תאריך בדיקת הנגישות האחרונה</Fill>}>
        <P>
          ל-{brand} Model Management חשוב שכל אדם, כולל אנשים עם מוגבלות, יוכל להשתמש באתר. פעלנו להנגשת האתר בהתאם לתקנות שוויון זכויות לאנשים עם מוגבלות (התאמות נגישות
          לשירות), התשע״ג–2013, ולתקן הישראלי ת״י 5568, המבוסס על הנחיות WCAG 2.0 ברמה AA.
        </P>

        <H>מה עשינו</H>
        <List
          items={[
            'אפשר להשתמש באתר באמצעות המקלדת בלבד. קישור “דילוג לתוכן” מופיע ראשון בכל עמוד, והרכיב שבפוקוס מסומן במסגרת.',
            'העמודים בנויים עם כותרות, אזורים ותוויות, כך שקוראי מסך (VoiceOver,‏ TalkBack,‏ NVDA) יכולים להקריא אותם ולנווט בהם.',
            'לתמונות הדוגמניות יש טקסט חלופי; תמונות לקישוט מוסתרות מקוראי מסך.',
            'טקסט שמופיע באנימציה מוקרא במלואו בקוראי מסך.',
            'כשהמכשיר מוגדר להפחתת תנועה, האנימציות באתר מבוטלות והסרטונים בעמוד הבית לא מתנגנים ולא מתחלפים מעצמם.',
            'צבעי הטקסט והרקע נבחרו לניגודיות גבוהה, ואפשר להגדיל את הטקסט בעזרת הזום של הדפדפן.',
            'האתר מותאם לטלפונים, לטאבלטים, למכשירים מתקפלים ולמחשבים, לאורך ולרוחב.',
            'בטופס ההרשמה לכל שדה יש תווית, והטופס מציין במילים איזה שדה צריך תיקון.',
          ]}
        />

        <H>נבדק באמצעות</H>
        <P>
          <Fill>הדפדפנים והטכנולוגיות המסייעות שבהם נבדק האתר, למשל Chrome,‏ Safari,‏ Firefox ו-Edge ב-iOS,‏ Android,‏ macOS ו-Windows, עם VoiceOver ומקלדת</Fill>
        </P>

        <H>מה עדיין לא נגיש במלואו</H>
        <List
          items={[
            'כרטיסי הדוגמניות (קובצי PDF) מיועדים להדפסה וייתכן שלא יוקראו היטב בקורא מסך. אותם פרטים מופיעים בעמוד של כל דוגמנית.',
            'בעמוד הבית הסרטונים מתחלפים מעצמם, אלא אם המכשיר מוגדר להפחתת תנועה.',
            'חלק מהקרדיטים של הצילומים מגיעים מהצלמים וייתכן שאינם מלאים.',
          ]}
        />
        <P>אנחנו ממשיכים לשפר. אם משהו באתר קשה לכם לשימוש, נשמח שתספרו לנו: נתקן, או נעביר לכם את המידע בדרך אחרת.</P>

        <H>המשרד</H>
        <P>
          <Fill>הסדרי הנגישות במשרד או בסטודיו, אם מקבלים בו קהל: כניסה, חניה, מעלית, שירותים נגישים — או “קבלת קהל בתיאום מראש בלבד”</Fill>
        </P>

        <H>רכז/ת הנגישות</H>
        <P>לכל שאלה או בעיה בנושא נגישות אפשר לפנות לרכז/ת הנגישות שלנו:</P>
        <List
          items={[
            <>שם: <Fill>שם מלא</Fill></>,
            <>טלפון: <Fill>טלפון</Fill></>,
            <>דוא״ל: <Fill>דוא״ל</Fill> או {mail}</>,
            <>כתובת: <Fill>כתובת למשלוח דואר</Fill></>,
          ]}
        />
      </Hebrew>
    </LegalPage>
  )
}
