export default function CareersPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl font-bold mb-6">Careers at Kaploosh</h1>
          <p className="text-xl text-muted-foreground mb-12">Building the future of online business transactions</p>

          <div className="bg-muted/50 rounded-lg p-12 mb-12">
            <h2 className="text-2xl font-semibold mb-4">We're Not Hiring Right Now</h2>
            <p className="text-muted-foreground mb-6">
              While we don't have any open positions at the moment, we're always interested in connecting with talented
              individuals who share our passion for revolutionizing the online business marketplace.
            </p>
            <p className="text-muted-foreground">
              Check back soon or follow us on social media for updates on future opportunities.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 text-left">
            <div className="bg-card p-6 rounded-lg border">
              <h3 className="font-semibold mb-3">Our Mission</h3>
              <p className="text-sm text-muted-foreground">
                To create the most trusted and efficient marketplace for online business transactions.
              </p>
            </div>
            <div className="bg-card p-6 rounded-lg border">
              <h3 className="font-semibold mb-3">Our Values</h3>
              <p className="text-sm text-muted-foreground">
                Transparency, security, and innovation drive everything we do.
              </p>
            </div>
            <div className="bg-card p-6 rounded-lg border">
              <h3 className="font-semibold mb-3">Our Culture</h3>
              <p className="text-sm text-muted-foreground">
                We believe in remote-first work, continuous learning, and making a real impact.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
