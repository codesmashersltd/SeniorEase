import { Link } from 'react-router-dom';
import { usePageMeta } from '../hooks/usePageMeta';

export default function CookiePolicy() {
  usePageMeta(
    "Cookie Policy | SeniorEase",
    "Read the SeniorEase Cookie Policy explaining the strictly necessary browser storage and payment cookies used on senioreease.com."
  );

  return (
    <div className="bg-white py-24">
      <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Cookie Policy</h1>

        <div className="prose prose-teal max-w-none text-gray-600 space-y-8">
          <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 space-y-2">
            <p className="font-semibold text-gray-900">Effective Date: 01 June 2026</p>
            <p className="font-semibold text-gray-900">
              Website:{' '}
              <a
                href="https://www.senioreease.com"
                className="text-teal-600 hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                https://www.senioreease.com
              </a>
            </p>
            <p className="font-semibold text-gray-900">Company Name: SeniorEase</p>
            <p className="font-semibold text-gray-900">
              Email:{' '}
              <a href="mailto:privacy@senioreease.com" className="text-teal-600 hover:underline">
                privacy@senioreease.com
              </a>
            </p>
            <p className="font-semibold text-gray-900">
              Telephone:{' '}
              <a href="tel:+443304010019" className="text-teal-600 hover:underline">
                +44 (0) 330 401 0019
              </a>
            </p>
          </div>

          <hr className="border-gray-200" />

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">1. What Are Cookies and Browser Storage?</h2>
            <p className="mb-4">
              Cookies are small text files placed on your computer, tablet, or smartphone when you visit a website. Modern websites also use built-in browser storage technologies (such as <strong className="text-gray-900">localStorage</strong> and <strong className="text-gray-900">IndexedDB</strong>) to remember your login session securely while you move between pages.
            </p>
            <p>
              This Cookie Policy explains clearly and transparently what technologies <strong className="text-gray-900">senioreease.com</strong> actually uses, why they are needed, and how you can manage them.
            </p>
          </section>

          <hr className="border-gray-200" />

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">2. Technologies We Actually Use (Strictly Necessary Only)</h2>
            <p className="mb-4 font-semibold text-gray-900 bg-teal-50/50 p-4 rounded-xl border border-teal-100/50">
              SeniorEase does not use advertising cookies, behavioural profiling, social media tracking pixels, or third-party marketing analytics tools (such as Google Analytics) on senioreease.com.
            </p>
            <p className="mb-4">
              We only use <strong className="text-gray-900">strictly necessary</strong> browser storage and payment security technologies required to deliver the features you explicitly request:
            </p>
            <div className="overflow-x-auto">
              <table className="min-w-full border border-gray-200 rounded-xl overflow-hidden text-left text-sm">
                <thead className="bg-gray-50 text-gray-900">
                  <tr>
                    <th className="px-4 py-3 font-bold border-b border-gray-200">Technology / Provider</th>
                    <th className="px-4 py-3 font-bold border-b border-gray-200">Storage Type</th>
                    <th className="px-4 py-3 font-bold border-b border-gray-200">Purpose</th>
                    <th className="px-4 py-3 font-bold border-b border-gray-200">Category</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  <tr>
                    <td className="px-4 py-3 font-semibold text-gray-900">Firebase Authentication &amp; Firestore</td>
                    <td className="px-4 py-3">IndexedDB &amp; localStorage</td>
                    <td className="px-4 py-3">
                      Keeps customers securely signed into the My Account portal, remembers account session tokens, and loads subscription and support details.
                    </td>
                    <td className="px-4 py-3">Strictly Necessary</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold text-gray-900">SeniorEase Admin Portal Session</td>
                    <td className="px-4 py-3">localStorage (<code>admin_access</code>)</td>
                    <td className="px-4 py-3">
                      Used exclusively for authorised SeniorEase staff logging into the internal administration dashboard. Not used for regular visitors or customers.
                    </td>
                    <td className="px-4 py-3">Strictly Necessary (Staff only)</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold text-gray-900">Stripe Hosted Invoices &amp; Payment Pages</td>
                    <td className="px-4 py-3">HTTPS Cookies (on Stripe&apos;s domain)</td>
                    <td className="px-4 py-3">
                      When you open an emailed invoice or pay via Stripe (card or Stripe Bacs Direct Debit), Stripe sets strictly necessary cookies for payment session integrity, security, and fraud prevention.
                    </td>
                    <td className="px-4 py-3">Strictly Necessary (Payment Security)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <hr className="border-gray-200" />

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">3. Third-Party Payment Processing (Stripe)</h2>
            <p className="mb-4">
              All subscription billing, invoice links, card payments, and Stripe Bacs Direct Debit mandates are processed securely by <strong className="text-gray-900">Stripe</strong>. When you follow a payment or invoice link hosted by Stripe, Stripe acts as an independent payment processor and may place essential security and fraud-prevention cookies on its own domain.
            </p>
            <p>
              You can read more about Stripe&apos;s cookies and privacy practices at{' '}
              <a
                href="https://stripe.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-teal-600 hover:underline font-medium"
              >
                stripe.com/privacy
              </a>
              .
            </p>
          </section>

          <hr className="border-gray-200" />

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Why No Marketing Cookie Banner Is Shown</h2>
            <p>
              Under UK data protection law (the Privacy and Electronic Communications Regulations (PECR) and UK GDPR), consent banners are required before placing non-essential cookies such as analytics, advertising, or tracking cookies. Because <strong className="text-gray-900">senioreease.com</strong> only uses strictly necessary technical storage needed to authenticate your account and process requested payments securely, we do not drop optional tracking cookies on your device. If we ever introduce optional analytics or non-essential cookies in the future, we will update this policy and ask for your clear consent beforehand.
            </p>
          </section>

          <hr className="border-gray-200" />

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">5. How to Manage or Clear Cookies &amp; Site Data</h2>
            <p className="mb-4">
              You can view, block, or delete cookies and site storage at any time through your web browser settings (for example, in Google Chrome, Apple Safari, Microsoft Edge, or Mozilla Firefox).
            </p>
            <ul className="list-disc pl-6 space-y-2 mb-4">
              <li>Clearing browser site data for <strong className="text-gray-900">senioreease.com</strong> will sign you out of your My Account portal.</li>
              <li>Blocking strictly necessary cookies or Stripe security cookies may prevent hosted Stripe invoice and Direct Debit pages from completing safely.</li>
            </ul>
            <p>
              If you would like gentle step-by-step guidance on managing browser privacy settings, our UK support team is happy to help on{' '}
              <a href="tel:+443304010019" className="text-teal-600 hover:underline font-medium">
                +44 (0) 330 401 0019
              </a>
              .
            </p>
          </section>

          <hr className="border-gray-200" />

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">6. More Information &amp; Contact Us</h2>
            <p className="mb-6">
              For full details about how we handle your personal information, please read our{' '}
              <Link to="/privacy" className="text-teal-600 hover:underline font-medium">
                Privacy Policy
              </Link>
              . If you have any questions about this Cookie Policy, contact us using the details below:
            </p>
            <div className="bg-teal-50/50 p-6 rounded-2xl border border-teal-100/50 space-y-1">
              <p className="font-bold text-teal-900 mb-2">SeniorEase</p>
              <p>
                <span className="font-semibold text-teal-800">Email:</span>{' '}
                <a href="mailto:privacy@senioreease.com" className="text-teal-700 hover:underline">
                  privacy@senioreease.com
                </a>
              </p>
              <p>
                <span className="font-semibold text-teal-800">Phone:</span>{' '}
                <a href="tel:+443304010019" className="text-teal-700 hover:underline">
                  +44 (0) 330 401 0019
                </a>
              </p>
              <p>
                <span className="font-semibold text-teal-800">Address:</span> SeniorEase, 14/2E Docklands Business Centre, 10-16 Tiller Road, London, E14 8PX
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
