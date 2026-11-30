import type { Metadata } from "next";
import { PageShell, Prose } from "@/components/page-shell";

export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy" } };
export const dynamic = "force-dynamic";

export default function PrivacyPage() {
  return (
    <PageShell>
      <Prose title="Privacy Policy" updated="30 November 2026">
        <p>PawCare (&ldquo;we&rdquo;, &ldquo;us&rdquo;) provides at-home pet grooming and pet food delivery. This page explains what information we collect when you use this website and what we do with it.</p>

        <h2>What we collect</h2>
        <p>When you request a booking we collect only what we need to provide the service:</p>
        <ul>
          <li>Your name, phone / WhatsApp number and full address (including city and area).</li>
          <li>Your pet&apos;s species, size, breed or age, and any notes you add (for example temperament or health).</li>
          <li>The services, food or supplies you choose, your preferred date and time window, your payment preference and any promo code you enter.</li>
        </ul>
        <p>You do not need to create an account.</p>

        <h2>How we use it</h2>
        <ul>
          <li>To confirm your booking and contact you on WhatsApp or by phone about it.</li>
          <li>To send our team an alert about the new booking (by email and/or message).</li>
          <li>To show you your booking status when you enter your reference code and phone number.</li>
          <li>To keep records of services provided and payments received.</li>
        </ul>
        <p>We do not sell your personal information and we do not use it for advertising by third parties.</p>

        <h2>Who can see it</h2>
        <p>Your booking details are stored in our database and are visible to the PawCare team. We use service providers to run the website: hosting, a database provider, and an email or messaging service that delivers booking alerts to us. These providers process data only to provide those services. If you tap &ldquo;Confirm on WhatsApp&rdquo;, your booking summary is sent through WhatsApp under WhatsApp&apos;s own terms.</p>

        <h2>On your device</h2>
        <ul>
          <li><b>Remember my details:</b> if you leave this ticked, your name, phone, address, area and pet details are saved in your browser on your own device so the form pre-fills next time. They are not sent anywhere until you submit a booking. Untick it, or use &ldquo;Clear saved details&rdquo;, to remove them.</li>
          <li><b>Language:</b> a small cookie remembers whether you chose English or Urdu.</li>
        </ul>

        <h2>How long we keep it</h2>
        <p>We keep booking records for as long as needed to provide the service and keep our business records, then delete or anonymise them.</p>

        <h2>Your choices</h2>
        <p>You can ask us to see, correct or delete the personal information we hold about you. Message us on WhatsApp using the link in the footer and quote your booking reference.</p>

        <h2>Changes</h2>
        <p>If we change this policy we will update the date at the top of this page.</p>
      </Prose>
    </PageShell>
  );
}
