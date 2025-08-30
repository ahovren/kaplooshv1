export default function TermsPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-4">Terms of Service</h1>
        <p className="text-muted-foreground">Effective Date: January 2025</p>
      </div>

      <div className="prose prose-gray max-w-none space-y-8">

        {/* 1. Acceptance */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">1. Acceptance of Terms</h2>
          <p className="text-muted-foreground">
            By accessing or using Kaploosh (“Kaploosh,” “we,” “our,” “us,” or “the Platform”), 
            you agree to be bound by these Terms of Service and our Privacy Policy. 
            If you do not agree, you may not use the Platform.
          </p>
        </section>

        {/* 2. Eligibility */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">2. Eligibility</h2>
          <p className="text-muted-foreground">
            You must be at least 18 years old and legally able to form binding contracts to use the Platform. 
            By registering, you represent that you meet these requirements.
          </p>
        </section>

        {/* 3. Accounts */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">3. User Accounts</h2>
          <p className="text-muted-foreground">
            You are responsible for maintaining the confidentiality of your login credentials 
            and all activity under your account. Kaploosh may suspend or terminate accounts 
            at its sole discretion for violations of these Terms, suspicious activity, or legal reasons.
          </p>
        </section>

        {/* 4. Marketplace Conduct */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">4. Marketplace Conduct</h2>
          <p className="text-muted-foreground">
            Users must act in good faith, respond promptly to inquiries, and avoid deceptive practices. 
            Kaploosh may remove listings or suspend accounts for ghosting, misrepresentation, or other conduct 
            that undermines trust in the marketplace.
          </p>
        </section>

        {/* 5. Business Listings */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">5. Business Listings</h2>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li>You represent that you have the legal right and authority to list the business for sale.</li>
            <li>All information you provide must be accurate, truthful, and complete.</li>
            <li>Listings must comply with all applicable laws, regulations, and industry standards.</li>
            <li>You are solely responsible for verifying the accuracy of information in any listing you access or purchase.</li>
          </ul>
        </section>

        {/* 6. Transactions */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">6. Transactions and Payments</h2>
          <p className="text-muted-foreground">
            Kaploosh facilitates introductions between buyers and sellers but is <strong>not a party </strong> 
            to any transaction. Payments may be facilitated through third-party escrow or payment processors. 
            By engaging in a transaction, you agree that:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li>All financial obligations are solely between buyer and seller.</li>
            <li>Kaploosh does not guarantee the performance, profitability, or legality of any listed business.</li>
            <li>Transaction and service fees apply as set forth in the 
              <a href="/fees" className="underline"> Kaploosh Fee Schedule</a>, 
              which is incorporated into these Terms by reference.
            </li>
          </ul>
        </section>

        {/* 7. Off-Platform Transactions */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">7. Off-Platform Transactions Prohibited</h2>
          <p className="text-muted-foreground">
            Users are strictly prohibited from completing, attempting to complete, or encouraging others to complete 
            any transaction for a business or related assets outside of the Kaploosh Platform once initial contact 
            has been made through the Platform. 
            Any attempt to bypass fees may result in suspension, termination, forfeiture of fees, 
            and a penalty equal to the applicable transaction fee plus an additional 10% of the transaction value.
          </p>
        </section>

        {/* 8. Non-Disclosure */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">8. Non-Disclosure Agreements</h2>
          <p className="text-muted-foreground">
            Certain information is protected by NDAs. By signing or electronically accepting an NDA, 
            you agree to use confidential information solely to evaluate business opportunities 
            and not disclose it to unauthorized parties.
          </p>
        </section>

        {/* 9. User Content */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">9. User Content</h2>
          <p className="text-muted-foreground">
            By submitting content (including listings, images, and descriptions) to the Platform, 
            you grant Kaploosh a worldwide, non-exclusive, royalty-free license to display, reproduce, 
            and promote such content in connection with operating the Platform. 
            You remain the owner of your content.
          </p>
        </section>

        {/* 10. Prohibited Uses */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">10. Prohibited Uses</h2>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li>Fraudulent, deceptive, or unlawful practices</li>
            <li>Posting false or misleading information</li>
            <li>Infringing intellectual property rights</li>
            <li>Harassing, threatening, or abusing other users</li>
            <li>Uploading malware, spam, or harmful code</li>
          </ul>
        </section>

        {/* 11. Intellectual Property */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">11. Intellectual Property</h2>
          <p className="text-muted-foreground">
            The Kaploosh name, logo, and platform content are the property of Kaploosh LLC 
            and may not be copied, modified, or used without our prior written consent.
          </p>
        </section>

        {/* 12. Valuation Disclaimer */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">12. Valuation & Listing Disclaimer</h2>
          <p className="text-muted-foreground">
            Any valuations, projections, or business details presented on the Platform 
            are for informational purposes only. Kaploosh makes no guarantee of accuracy, 
            completeness, profitability, or suitability of any listing.
          </p>
        </section>

        {/* 13. No Advice */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">13. No Professional Advice</h2>
          <p className="text-muted-foreground">
            Information provided on the Platform does not constitute financial, legal, tax, or investment advice. 
            Users are responsible for conducting their own due diligence and consulting qualified advisors before completing transactions.
          </p>
        </section>

        {/* 14. Third-Party Services */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">14. Third-Party Services</h2>
          <p className="text-muted-foreground">
            Escrow, payment processing, hosting, analytics, and communication services 
            are provided by third parties. Such services are subject to their own terms. 
            Kaploosh is not responsible for third-party errors, delays, or disputes.
          </p>
        </section>

        {/* 15. Refund Policy */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">15. Refund Policy</h2>
          <p className="text-muted-foreground">
            All fees paid to Kaploosh are <strong>non-refundable</strong>, 
            including listing fees, transaction fees, and premium services, 
            except where required by applicable law. Escrowed funds are subject 
            to the terms of the escrow provider, but Kaploosh’s service fees remain non-refundable.
          </p>
        </section>

        {/* 16. Beta Disclaimer */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">16. Beta Disclaimer</h2>
          <p className="text-muted-foreground">
            Kaploosh may operate in beta or MVP form. Features may be incomplete or contain errors. 
            You acknowledge that use of the Platform during this stage is at your own risk 
            and Kaploosh makes no guarantees of availability or functionality.
          </p>
        </section>

        {/* 17. Assumption of Risk */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">17. Assumption of Risk</h2>
          <p className="text-muted-foreground">
            Users acknowledge that transactions involve risk. 
            Kaploosh is not responsible for business performance, profitability, or compliance once sold. 
            You assume full responsibility for evaluating and accepting such risks.
          </p>
        </section>

        {/* 18. Disclaimer of Warranties */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">18. Disclaimer of Warranties</h2>
          <p className="text-muted-foreground">
            The Platform is provided “as is” and “as available” without warranties of any kind. 
            Kaploosh does not warrant uninterrupted service, error-free functionality, or guaranteed outcomes.
          </p>
        </section>

        {/* 19. Limitation of Liability */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">19. Limitation of Liability</h2>
          <p className="text-muted-foreground">
            To the fullest extent permitted by law, Kaploosh and its affiliates shall not be liable 
            for any indirect, incidental, consequential, special, or punitive damages, 
            including lost profits or reputational harm.
          </p>
        </section>

        {/* 20. Indemnification */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">20. Indemnification</h2>
          <p className="text-muted-foreground">
            You agree to indemnify and hold harmless Kaploosh from claims, damages, costs, 
            or expenses arising from your use of the Platform, violation of these Terms, 
            or infringement of third-party rights.
          </p>
        </section>

        {/* 21. Monitoring Rights */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">21. Monitoring & Enforcement</h2>
          <p className="text-muted-foreground">
            Kaploosh reserves the right, but has no obligation, to monitor communications, listings, 
            and transactions to enforce these Terms. We may remove or modify content, suspend accounts, 
            or take legal action at our discretion.
          </p>
        </section>

        {/* 22. Force Majeure */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">22. Force Majeure</h2>
          <p className="text-muted-foreground">
            Kaploosh is not liable for failures or delays caused by events beyond our reasonable control, 
            including natural disasters, labor disputes, cyberattacks, government actions, or technical outages.
          </p>
        </section>

        {/* 23. Export & Compliance */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">23. Export & Compliance</h2>
          <p className="text-muted-foreground">
            You agree to comply with all applicable export control, sanctions, 
            and anti-money laundering laws. Kaploosh reserves the right to deny 
            or terminate accounts based on compliance obligations.
          </p>
        </section>

        {/* 24. Class Action Waiver */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">24. Class Action Waiver</h2>
          <p className="text-muted-foreground">
            You agree that any disputes must be resolved individually. 
            You waive the right to participate in class, collective, or representative actions against Kaploosh.
          </p>
        </section>

        {/* 25. Governing Law & Disputes */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">25. Governing Law & Dispute Resolution</h2>
          <p className="text-muted-foreground">
            These Terms are governed by the laws of Montana, USA. 
            Disputes shall be resolved through binding arbitration in Montana, 
            except where prohibited by law.
          </p>
        </section>

        {/* 26. Electronic Communications */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">26. Electronic Communications & Signatures</h2>
          <p className="text-muted-foreground">
            By using the Platform, you consent to receive communications electronically. 
            You agree that electronic signatures and records have the same legal force 
            as handwritten signatures.
          </p>
        </section>

        {/* 27. Survival */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">27. Survival</h2>
          <p className="text-muted-foreground">
            The following provisions survive account termination: 
            confidentiality, NDAs, fees, indemnification, limitation of liability, 
            dispute resolution, off-platform prohibition, and any provisions 
            intended by their nature to survive.
          </p>
        </section>

        {/* 28. Boilerplate */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">28. General Provisions</h2>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li><strong>Entire Agreement:</strong> These Terms, Privacy Policy, and Fee Schedule form the entire agreement.</li>
            <li><strong>Severability:</strong> If any provision is invalid, the rest remain enforceable.</li>
            <li><strong>Governing Language:</strong> These Terms are drafted in English. If translated, the English version controls.</li>
            <li><strong>Notice of Changes:</strong> Kaploosh may update these Terms; material changes will be notified by email or in-app notice at least 7 days before becoming effective.</li>
          </ul>
        </section>

        {/* 29. Contact */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">29. Contact Information</h2>
          <p className="text-muted-foreground">
            For questions, contact us at <a href="mailto:legal@kaploosh.com">legal@kaploosh.com</a> 
            or write to Kaploosh LLC, MT, USA.
          </p>
        </section>
      </div>
    </div>
  )
}
