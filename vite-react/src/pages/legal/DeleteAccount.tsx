import { LegalLayout, Section, Bullets } from './LegalLayout'

const SUPPORT_EMAIL = 'support@stampdbahamas.com'

// The address the app stores ask for: how to delete a Stampd or Stampd
// Business account, and what is removed and kept. Linked from both store
// listings, so it has to stand on its own for someone who no longer has the app.
export default function DeleteAccount() {
  return (
    <LegalLayout title="Delete your account" lastUpdated="November 22, 2026">
      <p>
        This page explains how to delete your account for the <strong>Stampd</strong> app (for
        customers) and the <strong>Stampd Business</strong> app (for business owners and staff), both
        from Stampd Bahamas. You can delete your account in the app, or ask us to do it by email.
      </p>

      <Section heading="Stampd (customers)">
        <p><strong>In the app:</strong></p>
        <Bullets items={[
          'Open Stampd and go to Profile.',
          'Tap Delete account and confirm.',
        ]} />
        <p>
          Your profile, your PIN, your loyalty cards, stamps and rewards are permanently removed.
          This cannot be undone.
        </p>
      </Section>

      <Section heading="Stampd Business (owners and staff)">
        <p><strong>In the app:</strong></p>
        <Bullets items={[
          'Open Stampd Business and go to More.',
          'Tap Delete account (owners) or Delete my login (staff) and confirm.',
        ]} />
        <p>
          <strong>Owners:</strong> your business closes on Stampd straight away. Stamping, rewards,
          specials and gift cards stop, your business no longer shows in the Stampd app, and your login
          and your staff logins stop working. We then email you to confirm, and remove your account
          and business details within 30 days.
        </p>
        <p>
          <strong>Staff:</strong> your login is removed straight away. Stamps you have already given
          keep your first name on them in the business’s records.
        </p>
      </Section>

      <Section heading="No longer have the app?" highlight="If the app is gone from your phone">
        <p>
          Email <a href={`mailto:${SUPPORT_EMAIL}?subject=Delete%20my%20account`}>{SUPPORT_EMAIL}</a>{' '}
          from the email address on your account, with the subject “Delete my account”. Say whether
          it is a Stampd or a Stampd Business account. We delete it within 30 days and email you when
          it is done.
        </p>
      </Section>

      <Section heading="What we keep">
        <Bullets items={[
          'A business’s own records of stamps given and rewards redeemed, without your profile, which the business may need for its bookkeeping.',
          'Unspent gift card balances that customers hold at a business that closes, until they are settled with the business’s owner.',
          'Anything the law requires us to keep, for only as long as it requires.',
        ]} />
      </Section>
    </LegalLayout>
  )
}
