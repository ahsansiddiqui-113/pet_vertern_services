import type { Metadata } from "next";
import { PageShell, Prose } from "@/components/page-shell";

export const metadata: Metadata = { title: "Terms of Service", alternates: { canonical: "/terms" } };
export const dynamic = "force-dynamic";

export default function TermsPage() {
  return (
    <PageShell>
      <Prose title="Terms of Service" updated="30 November 2026">
        <p>These terms apply when you request a booking from PawCare through this website. By submitting a booking request you agree to them.</p>

        <h2>Bookings</h2>
        <ul>
          <li>Submitting the form is a <b>request</b>. Your booking is confirmed only when PawCare confirms the date and time with you, normally on WhatsApp.</li>
          <li>Time windows (morning, afternoon, evening) are approximate arrival windows.</li>
          <li>If we cannot serve your area or time, we will tell you and suggest an alternative.</li>
        </ul>

        <h2>Prices and payment</h2>
        <ul>
          <li>The total shown on the website is an <b>estimate</b> based on the services and pet size you select, plus any home visit fee for your area.</li>
          <li>Food and supplies are priced when we confirm your booking.</li>
          <li>Promo codes apply to grooming services only (not the visit fee) and may be withdrawn or limited at any time.</li>
          <li>You pay either in cash after the service or by online / bank transfer, as you choose when booking.</li>
        </ul>

        <h2>Changes and cancellations</h2>
        <p>Please tell us as early as possible if you need to change or cancel a booking, by messaging us on WhatsApp with your booking reference.</p>

        <h2>Your pet</h2>
        <ul>
          <li>Please tell us about anything that affects handling or safety: temperament, biting or scratching history, skin conditions, allergies, pregnancy or recent illness.</li>
          <li>We may stop or decline a service if we believe it is unsafe for the pet, our staff or others, and may charge for the visit already made.</li>
          <li>Grooming services are not veterinary services. If you think your pet is unwell, please see a veterinarian.</li>
        </ul>

        <h2>Access</h2>
        <p>Please make sure someone is available at the address during the time window, with safe access to the pet and a suitable place for the service.</p>

        <h2>Liability</h2>
        <p>We take care of every pet we handle. To the extent permitted by law, PawCare is not liable for indirect or consequential loss, and our liability for any booking is limited to the amount you paid for it. Nothing in these terms limits any right you have under applicable consumer law.</p>

        <h2>Using the website</h2>
        <p>Please give accurate information and do not misuse the booking form. We may refuse requests that look fraudulent or abusive.</p>

        <h2>Privacy</h2>
        <p>How we handle your information is explained in our <a href="/privacy" className="text-primary underline">Privacy Policy</a>.</p>

        <h2>Changes and governing law</h2>
        <p>We may update these terms; the date above shows the latest version. These terms are governed by the laws of Pakistan.</p>
      </Prose>
    </PageShell>
  );
}
