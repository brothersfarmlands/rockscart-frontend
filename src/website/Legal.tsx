import type { ReactNode } from "react";
import { Logo } from "../Logo";
import { contact } from "./content";

const updated = "2 January 2027";
const email = contact.email;

function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="legal-page">
      <header className="legal-header">
        <a href="/" aria-label="RocksCart home">
          <Logo className="legal-logo" />
        </a>
        <nav aria-label="Legal">
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
          <a href="/delete-account">Delete account</a>
        </nav>
      </header>
      <article className="legal-body">
        <h1>{title}</h1>
        <p className="legal-updated">Last updated: {updated}</p>
        {children}
      </article>
      <footer className="web-footer">
        <strong>RocksCart</strong>
        <p>© 2026 RocksCart · Freshness at your doorstep</p>
        <nav aria-label="Footer">
          <a href="/">Home</a>
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
        </nav>
      </footer>
    </main>
  );
}

const Mail = () => <a href={`mailto:${email}`}>{email}</a>;

export function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy">
      <p>
        This policy explains what information RocksCart (operated by Brothers Farmlands Private Limited, India) collects when you use
        the RocksCart app or website, why we need it, and the choices you have. It is written to meet India's Digital
        Personal Data Protection Act, 2023.
      </p>
      <h2>What we collect</h2>
      <ul>
        <li><strong>Account details:</strong> your name, mobile number and email address. We need both the number and the email before you can order.</li>
        <li><strong>Delivery addresses</strong> you save, including the recipient name and phone number.</li>
        <li><strong>Your area:</strong> if we do not deliver to you yet, the area you type in, so that we can contact you when we do.</li>
        <li><strong>Orders:</strong> what you bought, amounts, coupons used, delivery status and the delivery photo our rider takes at your door.</li>
        <li><strong>Payments:</strong> handled by Razorpay. We receive only the payment status and reference, never your card, UPI PIN or bank details.</li>
        <li><strong>Device token</strong> for order notifications, and basic technical logs (such as errors) to keep the service working.</li>
      </ul>
      <p>We do not collect your contacts, photos, precise location or browsing history, and we do not show third-party ads.</p>
      <h2>How we use it</h2>
      <ul>
        <li>To sign you in, take and deliver your orders, and send order updates.</li>
        <li>To take payments, handle refunds and keep the records Indian tax law requires.</li>
        <li>To answer your support requests and prevent fraud.</li>
      </ul>
      <p>We never sell your personal data.</p>
      <h2>Who we share it with</h2>
      <p>Only the service providers that run RocksCart for us, and only what each one needs:</p>
      <ul>
        <li>Razorpay (payments), SMS providers (login codes), Google Firebase (Google sign-in and notifications).</li>
        <li>Our hosting and storage providers, which store data on our behalf: Amazon Web Services (AWS) and, for an older backup copy, Supabase.</li>
        <li>Our delivery riders, who see your name, address and phone number for the orders they deliver.</li>
      </ul>
      <p>We may also share information when the law requires it.</p>
      <h2>How long we keep it</h2>
      <p>
        We keep your account while you use RocksCart. When you delete your account, your name, mobile number, email and
        saved addresses are erased straight away. Order amounts and items are kept without your details for as long as
        tax law requires (usually up to 8 years).
      </p>
      <h2>Your rights</h2>
      <ul>
        <li>See and correct your details in the app under Profile.</li>
        <li>Delete your account at any time: see <a href="/delete-account">how to delete your account</a>.</li>
        <li>Ask for a copy of your data, or raise a complaint, by writing to <Mail />.</li>
      </ul>
      <h2>Security</h2>
      <p>
        All data travels over encrypted connections (HTTPS). Staff passwords are stored as one-way hashes, and only
        authorised staff can see customer details.
      </p>
      <h2>Children</h2>
      <p>RocksCart is meant for adults. We do not knowingly collect data from children under 18.</p>
      <h2>Contact and grievance officer</h2>
      <p>
        For any privacy question or complaint, write to our grievance officer at <Mail />. We reply within 7 days and
        resolve complaints within 30 days.
      </p>
      <p>If we change this policy, we will update the date above and tell you in the app for any important change.</p>
    </LegalPage>
  );
}

export function TermsPage() {
  return (
    <LegalPage title="Terms & Conditions">
      <p>
        These terms apply when you use the RocksCart app or website, operated by Brothers Farmlands Private Limited, India. By placing an
        order you agree to them.
      </p>
      <h2>Your account</h2>
      <ul>
        <li>You sign in with your mobile number or Google account and are responsible for orders placed from it.</li>
        <li>Please give a correct delivery address and a phone number where you can be reached.</li>
      </ul>
      <h2>Prices and products</h2>
      <ul>
        <li>Prices follow daily market rates and may change. The price at checkout is the price you pay, and it shows any delivery, handling or other charge before you pay.</li>
        <li>Fresh produce is natural: weight can vary by up to ±10%, and pictures are for illustration.</li>
        <li>If an item runs out after you order, we refund it or contact you for a replacement.</li>
      </ul>
      <h2>Delivery</h2>
      <ul>
        <li>We deliver to the areas shown in the app. Delivery times are estimates and can change with traffic or weather.</li>
        <li>Our rider may take a photo at delivery as proof that the order arrived.</li>
      </ul>
      <h2>Payments</h2>
      <ul>
        <li>All orders are paid online in advance (UPI, card, net banking) through Razorpay. We do not take cash on delivery.</li>
        <li>Unpaid online orders are cancelled automatically after 30 minutes.</li>
      </ul>
      <h2>Cancellations, returns and refunds</h2>
      <ul>
        <li>To cancel an order, contact us through Help & Support. Travelling and managing charges may be deducted from the refund, and the order screen shows each deduction.</li>
        <li>Report damaged, missing or poor-quality items within 24 hours of delivery through Help & Support.</li>
        <li>Approved refunds for online payments go back to the original payment method within 5–7 working days.</li>
      </ul>
      <h2>Coupons</h2>
      <p>Coupons cannot be combined, have minimum order values and expiry dates, and can be withdrawn at any time.</p>
      <h2>Fair use</h2>
      <p>
        Do not misuse the service, place fake orders or try to break into it. We may block accounts that do.
      </p>
      <h2>Liability</h2>
      <p>
        We do our best to deliver fresh, correct orders on time. Our responsibility for any order is limited to the
        amount you paid for it.
      </p>
      <h2>Law and contact</h2>
      <p>
        These terms follow the laws of India. Questions or complaints: <Mail />. See also our{" "}
        <a href="/privacy">Privacy Policy</a>.
      </p>
    </LegalPage>
  );
}

export function DeleteAccountPage() {
  return (
    <LegalPage title="Delete your RocksCart account">
      <h2>In the app (instant)</h2>
      <ol>
        <li>Open the RocksCart app and sign in.</li>
        <li>Go to <strong>Profile → Account Privacy</strong>.</li>
        <li>Tap <strong>Delete account</strong> and confirm.</li>
      </ol>
      <p>If an order is still on its way, wait until it is delivered, or contact us to cancel it first.</p>
      <h2>By email</h2>
      <p>
        Can't use the app? Email <Mail /> from any address with the subject "Delete my account" and the mobile number
        you sign in with. We confirm by SMS and delete the account within 7 days.
      </p>
      <h2>What is deleted</h2>
      <ul>
        <li>Your name, mobile number and email address</li>
        <li>Saved addresses, wishlist, cart and notification settings</li>
        <li>Your sign-ins on all devices</li>
      </ul>
      <h2>What is kept</h2>
      <p>
        Order amounts and items, without your name, phone or address, for as long as Indian tax law requires (usually up
        to 8 years). Nothing else is kept.
      </p>
    </LegalPage>
  );
}
