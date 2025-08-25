export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">About Kaploosh</h1>
        <p className="text-xl text-muted-foreground">
          The trusted marketplace for buying and selling online businesses
        </p>
      </div>

      <div className="space-y-12">
        <section>
          <h2 className="text-2xl font-semibold mb-6">Our Mission</h2>
          <p className="text-lg leading-relaxed text-muted-foreground">
            Kaploosh exists to democratize business ownership by creating a transparent, secure marketplace where
            entrepreneurs can buy and sell online businesses with confidence. We believe that every successful online
            business should have the opportunity to find its next owner, and every aspiring entrepreneur should have
            access to proven business models.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-6">Why Choose Kaploosh?</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-3">Verified Listings</h3>
              <p className="text-muted-foreground">
                Every business listing is thoroughly vetted with financial verification, traffic validation, and asset
                confirmation.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-3">Secure Transactions</h3>
              <p className="text-muted-foreground">
                Our escrow system and NDA protection ensure safe, confidential transactions for both buyers and sellers.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-3">Expert Support</h3>
              <p className="text-muted-foreground">
                Our team of business brokers and legal experts guide you through every step of the buying or selling
                process.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-3">Fair Valuations</h3>
              <p className="text-muted-foreground">
                Our proprietary valuation algorithm provides accurate, market-based pricing for online businesses.
              </p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-6">Our Story</h2>
          <p className="text-lg leading-relaxed text-muted-foreground mb-4">
            Founded in 2024 by a team of serial entrepreneurs who experienced firsthand the challenges of buying and
            selling online businesses, Kaploosh was born from the need for a more transparent and efficient marketplace.
          </p>
          <p className="text-lg leading-relaxed text-muted-foreground">
            After facilitating over $50M in business transactions and helping hundreds of entrepreneurs achieve their
            goals, we continue to innovate and improve the business acquisition experience for our growing community.
          </p>
        </section>

        <section className="bg-muted/50 rounded-lg p-8">
          <h2 className="text-2xl font-semibold mb-6 text-center">Ready to Get Started?</h2>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/browse"
              className="inline-flex items-center justify-center rounded-md bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Browse Businesses
            </a>
            <a
              href="/sell/create"
              className="inline-flex items-center justify-center rounded-md border border-input bg-background px-6 py-3 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
            >
              List Your Business
            </a>
          </div>
        </section>
      </div>
    </div>
  )
}
