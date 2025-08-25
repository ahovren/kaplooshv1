export default function TermsPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-4">Terms and Conditions</h1>
        <p className="text-muted-foreground">Last updated: January 2025</p>
      </div>

      <div className="prose prose-gray max-w-none space-y-8">
        <section>
          <h2 className="text-2xl font-semibold mb-4">1. Acceptance of Terms</h2>
          <p className="text-muted-foreground leading-relaxed">
            By accessing and using Kaploosh ("the Platform"), you accept and agree to be bound by the terms and
            provision of this agreement. If you do not agree to abide by the above, please do not use this service.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">2. Use License</h2>
          <p className="text-muted-foreground leading-relaxed mb-4">
            Permission is granted to temporarily access Kaploosh for personal, non-commercial transitory viewing only.
            This is the grant of a license, not a transfer of title, and under this license you may not:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li>modify or copy the materials</li>
            <li>use the materials for any commercial purpose or for any public display</li>
            <li>attempt to reverse engineer any software contained on the Platform</li>
            <li>remove any copyright or other proprietary notations from the materials</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">3. User Accounts</h2>
          <p className="text-muted-foreground leading-relaxed">
            To access certain features of the Platform, you must register for an account. You are responsible for
            maintaining the confidentiality of your account credentials and for all activities that occur under your
            account.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">4. Business Listings</h2>
          <p className="text-muted-foreground leading-relaxed mb-4">
            When listing a business for sale, you represent and warrant that:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li>You have the legal right to sell the business</li>
            <li>All information provided is accurate and complete</li>
            <li>The business complies with all applicable laws and regulations</li>
            <li>You will respond to legitimate buyer inquiries in a timely manner</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">5. Transactions and Payments</h2>
          <p className="text-muted-foreground leading-relaxed">
            Kaploosh facilitates transactions between buyers and sellers but is not a party to any sale. All payments
            are processed through our secure escrow system or approved payment methods. Transaction fees apply as
            outlined in our fee schedule.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">6. Non-Disclosure Agreements</h2>
          <p className="text-muted-foreground leading-relaxed">
            Certain business information is protected by Non-Disclosure Agreements (NDAs). By signing an NDA, you agree
            to keep all confidential information strictly confidential and use it solely for the purpose of evaluating
            the business opportunity.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">7. Prohibited Uses</h2>
          <p className="text-muted-foreground leading-relaxed mb-4">
            You may not use the Platform for any unlawful purpose or to solicit others to perform unlawful acts.
            Prohibited activities include but are not limited to:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li>Fraudulent or deceptive practices</li>
            <li>Harassment or abuse of other users</li>
            <li>Violation of intellectual property rights</li>
            <li>Spam or unsolicited communications</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">8. Limitation of Liability</h2>
          <p className="text-muted-foreground leading-relaxed">
            Kaploosh shall not be liable for any indirect, incidental, special, consequential, or punitive damages,
            including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting
            from your use of the Platform.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">9. Contact Information</h2>
          <p className="text-muted-foreground leading-relaxed">
            If you have any questions about these Terms and Conditions, please contact us at legal@kaploosh.com.
          </p>
        </section>
      </div>
    </div>
  )
}
