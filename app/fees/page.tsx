export default function FeeSchedulePage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-4">Kaploosh Fee Schedule</h1>
        <p className="text-muted-foreground">Effective Date: January 2025</p>
        <p className="text-muted-foreground">
          This Fee Schedule forms part of the Kaploosh Terms of Service. By using the Platform, you agree to pay the fees outlined below.
        </p>
      </div>

      <div className="prose prose-gray max-w-none space-y-8">
        <section>
          <h2 className="text-2xl font-semibold mb-4">1. Listing Fees</h2>
          <p className="text-muted-foreground leading-relaxed">
            Creating an account and browsing listings is free. Sellers may incur fees for posting business listings, as follows:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li><strong>Standard Listing:</strong> $0 (free for basic visibility)</li>
            <li><strong>Featured Listing:</strong> $99 (one-time fee for 30 days of premium placement)</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">2. Transaction Fees</h2>
          <p className="text-muted-foreground leading-relaxed">
            Kaploosh charges a service fee on the successful sale of a business facilitated through the Platform. Fees are automatically deducted via escrow at closing.
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li><strong>Transaction Fee:</strong> 5% of the total purchase price (minimum $500, capped at $50,000)</li>
          </ul>
          <p className="text-muted-foreground mt-2">
            Buyers and sellers agree not to complete transactions outside of the Platform. Attempting to bypass fees violates the Terms of Service.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">3. Escrow & Payment Processing</h2>
          <p className="text-muted-foreground leading-relaxed">
            Escrow and payment services are provided by trusted third-party providers (such as Escrow.com or Stripe). These providers may charge separate processing fees, which are the responsibility of the buyer and/or seller as specified in the transaction agreement.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">4. Refunds</h2>
          <p className="text-muted-foreground leading-relaxed">
            All fees are non-refundable once a listing or transaction is created, except as required by law. 
            If a transaction does not close, escrowed funds (excluding Kaploosh fees and payment processor charges) will be returned in accordance with escrow provider terms.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">5. Fee Changes</h2>
          <p className="text-muted-foreground leading-relaxed">
            Kaploosh reserves the right to update this Fee Schedule at any time. Any changes will be effective upon posting to this page, and continued use of the Platform constitutes acceptance of the updated fees.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-4">6. Contact</h2>
          <p className="text-muted-foreground leading-relaxed">
            Questions about fees? Contact us at <a href="mailto:billing@kaploosh.com">billing@kaploosh.com</a>.
          </p>
        </section>
      </div>
    </div>
  )
}
