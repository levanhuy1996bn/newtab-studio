import privacyPolicy from '../docs/chrome-web-store/PRIVACY.md?raw'

const sellerTerms = 'https://fastspring.com/legal/terms-sale/'
const buyerSupport = 'https://fastspring.com/consumer-support/'

// The bilingual source has one section per language, separated by a horizontal rule.
const englishPrivacyBlocks = privacyPolicy.split(/^---\s*$/m, 1)[0].trim().split(/\r?\n\s*\r?\n/).slice(1)

export function ProPrivacyPolicy() {
  return <div className="pro-policy-content pro-privacy-content">
    {englishPrivacyBlocks.map((block) => block.startsWith('## ')
      ? <h2 key={block}>{block.slice(3)}</h2>
      : <p key={block}>{block}</p>)}
  </div>
}

export function ProTerms() {
  return <div className="pro-policy-content">
    <p>These terms apply when paid Mango PRO plans become available for Mango New Tab Studio.
      For purchases made through FastSpring, the seller’s terms shown at checkout apply to the transaction.
      {' '}<a href={sellerTerms} target="_blank" rel="noreferrer">FastSpring Terms of Sale</a></p>

    <h2>Your Mango account</h2>
    <p>Sign in with Google before purchasing so your purchase can be linked to the correct Mango account.
      Use the same account to access Mango PRO on supported Chrome profiles and devices. Cloud Sync is optional.</p>

    <h2>Annual plan</h2>
    <p>The Annual plan unlocks the Mango PRO theme library for one year. It automatically renews each
      year at the applicable renewal price unless you turn off auto-renewal before your next billing date.
      You can manage renewal through the order-management link in your receipt. If you turn off
      auto-renewal, you keep access through the end of the period you paid for.</p>

    <h2>Lifetime plan</h2>
    <p>The Lifetime plan is a one-time purchase with no recurring charge or scheduled expiration.
      It gives your account access to the Mango PRO theme library for as long as Mango PRO is operated.
      If the service is discontinued, any rights or remedies you have under applicable law still apply.</p>

    <h2>When access ends</h2>
    <p>If your subscription expires or your purchase is fully refunded, access from that purchase ends.
      Another active PRO purchase can still provide access. Your saved layouts and settings remain on
      your device and can be used again when access is restored.</p>

    <h2>Use of artwork</h2>
    <p>You may use PRO wallpapers in Mango New Tab Studio and share theme designs through Mango’s
      built-in sharing features where available. Reselling or redistributing the original artwork files
      requires permission.</p>

    <h2>Support and consumer rights</h2>
    <p>For billing questions, use the support link in your receipt.
      These terms do not limit your mandatory consumer rights.</p>
  </div>
}

export function ProRefundPolicy() {
  return <div className="pro-policy-content">
    <h2>First purchase</h2>
    <p>You can request a full refund within 14 days of your first Mango PRO purchase.
      This applies to both the Annual and Lifetime plans.</p>

    <h2>Annual renewals</h2>
    <p>A renewal does not start a new 14-day refund period. You can turn off auto-renewal through
      the order-management link in your receipt. This stops future charges, and you keep access
      through the end of the period you paid for. If you believe you were charged in error,
      contact buyer support so the charge can be reviewed.</p>

    <h2>How to request a refund</h2>
    <p>Use the support link in your receipt or contact buyer support with your order number and
      the email address you used at checkout. For purchases made through FastSpring,
      approved refunds are issued through FastSpring.
      {' '}<a href={buyerSupport} target="_blank" rel="noreferrer">FastSpring Buyer Support</a></p>

    <h2>After a full refund</h2>
    <p>PRO access from the refunded purchase ends. A full refund for an Annual plan also cancels
      its subscription to prevent future charges. Your saved layouts and settings remain on your device.</p>

    <h2>Consumer rights</h2>
    <p>This policy does not limit any cancellation, withdrawal, or refund rights you have under applicable law.</p>
  </div>
}

