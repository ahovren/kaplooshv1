export default function PrivacyPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-4">Privacy Policy</h1>
        <p className="text-muted-foreground">Effective Date: January 2025</p>
      </div>

      <div className="prose prose-gray max-w-none space-y-8">

        {/* 1. Introduction */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">1. Introduction</h2>
          <p className="text-muted-foreground">
            Kaploosh LLC (“Kaploosh,” “we,” “our,” “us”) operates an online marketplace for buying and selling digital businesses. 
            This Privacy Policy explains how we collect, use, disclose, and safeguard your information. 
            By accessing or using Kaploosh, you consent to the practices described herein.
          </p>
        </section>

        {/* 2. Information We Collect */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">2. Information We Collect</h2>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li><strong>Account Information:</strong> name, email, phone, and login credentials.</li>
            <li><strong>Business Information:</strong> financial, operational, and ownership details you provide when listing or acquiring a business.</li>
            <li><strong>Transaction Documents:</strong> legal agreements and related documents exchanged through the Platform, including Non-Disclosure Agreements (NDAs), Letters of Intent (LOIs), Asset Purchase Agreements, equity transfer documents, or other contracts between buyers and sellers. These documents may contain personal, financial, or confidential information.</li>
            <li><strong>Payment Data:</strong> billing details and transaction information (processed by third-party providers; Kaploosh does not store full card numbers).</li>
            <li><strong>Communications:</strong> inquiries, messages, negotiations, and support requests exchanged on or through the Platform.</li>
            <li><strong>Technical Data:</strong> IP address, browser, device, and usage logs via cookies and analytics tools.</li>
          </ul>
          <p className="text-muted-foreground leading-relaxed mt-4">
            <strong>Special Handling of Legal Documents:</strong> Transaction-related documents are stored securely and are only accessed, processed, or shared as necessary to facilitate business sales, enforce contractual obligations, comply with legal and regulatory requirements, or resolve disputes. 
            Kaploosh does not disclose such documents to third parties except (i) as directed by the parties to the transaction, (ii) as required by law, or (iii) to trusted service providers who assist in secure storage and processing.
          </p>
        </section>

        {/* 3. Data Ownership */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">3. Data Ownership</h2>
          <p className="text-muted-foreground leading-relaxed">
            Users retain full ownership and rights to all business and legal documents they upload, sign, or exchange 
            through the Kaploosh Platform, including but not limited to NDAs, Letters of Intent (LOIs), Asset Purchase Agreements, 
            and other contractual materials. 
          </p>
          <p className="text-muted-foreground leading-relaxed mt-4">
            Kaploosh does not claim any ownership over these documents. Our role is limited to facilitating the secure storage, 
            access, and transmission of such documents as necessary to support business transactions on the Platform. 
            Except as required to provide services, comply with legal obligations, or enforce our Terms of Service, 
            Kaploosh does not access, modify, or disclose user-owned transaction documents.
          </p>
        </section>

        {/* 4. How We Use Data */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">4. How We Use Your Information</h2>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li>Provide, maintain, and improve the Platform</li>
            <li>Facilitate secure transactions, escrow, and communications</li>
            <li>Verify identities, prevent fraud, and enforce NDAs</li>
            <li>Send service-related notices and updates</li>
            <li>Send marketing communications (with your consent)</li>
            <li>Comply with financial, tax, and legal obligations</li>
          </ul>
        </section>

        {/* 5. Legal Bases */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">5. Legal Bases for Processing</h2>
          <p className="text-muted-foreground">
            For users in the EEA, UK, and similar jurisdictions, Kaploosh processes personal data under the following bases:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li><strong>Contractual necessity</strong> (to provide marketplace services)</li>
            <li><strong>Legal obligations</strong> (tax, compliance, AML)</li>
            <li><strong>Legitimate interests</strong> (to secure, operate, and improve the Platform)</li>
            <li><strong>Consent</strong> (for optional marketing and cookies)</li>
          </ul>
        </section>

        {/* 6. Sharing */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">6. Information Sharing</h2>
          <p className="text-muted-foreground">
            We only share data as necessary to operate Kaploosh:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li><strong>Service Providers:</strong> escrow (Escrow.com), payment processors (Stripe), email (Zoho, Resend), hosting (Vercel, DigitalOcean), analytics (Google Analytics).</li>
            <li><strong>Counterparties:</strong> information may be shared with buyers/sellers during negotiations under NDA.</li>
            <li><strong>Legal Authorities:</strong> where required to comply with law or protect rights and safety.</li>
          </ul>
          <p className="text-muted-foreground mt-2">We do not sell personal data to advertisers or brokers.</p>
        </section>

        {/* 7. Data Retention */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">7. Data Retention</h2>
          <p className="text-muted-foreground">
            We retain account and business information as long as your account is active. 
            Transaction and financial records may be retained for at least 7 years for compliance. 
            After that period, data is securely deleted or anonymized.
          </p>
        </section>

        {/* 8. Security */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">8. Data Security</h2>
          <p className="text-muted-foreground">
            Kaploosh implements technical, administrative, and physical safeguards to protect data, 
            including encryption, access controls, and monitoring. 
            However, no system is 100% secure, and we cannot guarantee absolute protection.
          </p>
        </section>

        {/* 9. Cookies */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">9. Cookies and Tracking</h2>
          <p className="text-muted-foreground">
            We use cookies and analytics tools to improve user experience and measure usage. 
            You can disable cookies in your browser settings. 
            Marketing and analytics cookies are only used with your consent where required by law.
          </p>
        </section>

        {/* 10. International Transfers */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">10. International Data Transfers</h2>
          <p className="text-muted-foreground">
            Data may be processed in the United States or other jurisdictions. 
            Where required, we rely on Standard Contractual Clauses (SCCs) or other safeguards 
            to protect international transfers.
          </p>
        </section>

        {/* 11. Children */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">11. Children’s Privacy</h2>
          <p className="text-muted-foreground">
            Kaploosh is not directed to children under 13 (or 16 in the EEA). 
            We do not knowingly collect information from children. 
            If you believe a child has provided data, contact us and we will delete it.
          </p>
        </section>

        {/* 12. User Rights */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">12. Your Rights</h2>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li>Access, update, or delete your data</li>
            <li>Request a copy of your data in portable format</li>
            <li>Opt out of marketing communications</li>
            <li>For California residents: exercise your CCPA rights, including “Do Not Sell or Share My Personal Information.”</li>
            <li>For EEA/UK residents: file a complaint with a supervisory authority</li>
          </ul>
        </section>

        {/* 13. Marketing */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">13. Marketing Communications</h2>
          <p className="text-muted-foreground">
            With your consent, we may send promotional emails. 
            You may unsubscribe at any time using the link in the message or by contacting us directly.
          </p>
        </section>

        {/* 14. Changes */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">14. Changes to This Policy</h2>
          <p className="text-muted-foreground">
            We may update this Privacy Policy from time to time. 
            Material changes will be notified via email or a prominent notice on the Platform. 
            The “Effective Date” above reflects the most recent version.
          </p>
        </section>

        {/* 15. Contact */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">15. Contact Us</h2>
          <p className="text-muted-foreground">
            Questions or requests about this Privacy Policy? 
            Email us at <a href="mailto:privacy@kaploosh.com">privacy@kaploosh.com </a> 
            or write to Kaploosh LLC, MT, USA.
          </p>
        </section>
      </div>
    </div>
  )
}
