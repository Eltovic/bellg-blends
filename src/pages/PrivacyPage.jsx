import React from 'react';
import { Helmet } from 'react-helmet';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const PrivacyPage = () => {
  return (
    <>
      <Helmet>
        <title>Privacy Policy — Bell G Blends</title>
        <meta name="description" content="How Bell G Blends collects, uses, and protects your personal information." />
      </Helmet>

      <div className="min-h-screen flex flex-col bg-background">
        <Header />

        <main className="flex-1 py-16">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="text-4xl md:text-5xl font-bold mb-2 font-serif text-primary" style={{ letterSpacing: '-0.02em' }}>
              Privacy Policy
            </h1>
            <p className="text-sm text-muted-foreground mb-10">Last updated: June 9, 2026</p>

            <div className="prose prose-stone max-w-none space-y-8 text-foreground/80 leading-relaxed">
              <section>
                <h2 className="text-2xl font-bold font-serif text-primary mb-3">Information We Collect</h2>
                <p>
                  When you create an account, place an order, or sign up for our newsletter, we collect information
                  such as your name, email address, shipping address, and payment details. Payment information is
                  processed securely by our payment provider (Stripe) — we do not store your full card details on
                  our servers.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold font-serif text-primary mb-3">How We Use Your Information</h2>
                <ul className="list-disc pl-6 space-y-2">
                  <li>To process and fulfill your orders</li>
                  <li>To communicate with you about your orders, account, or customer support requests</li>
                  <li>To send wellness tips, product updates, and promotions if you've subscribed to our newsletter</li>
                  <li>To improve our products, website, and customer experience</li>
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-bold font-serif text-primary mb-3">Sharing Your Information</h2>
                <p>
                  We do not sell or rent your personal information to third parties. We share information only with
                  service providers that help us run our business — such as payment processors, shipping carriers,
                  and email service providers — and only to the extent necessary for them to perform their services.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold font-serif text-primary mb-3">Cookies</h2>
                <p>
                  Our website uses local storage to remember items in your shopping cart between visits. We may use
                  basic analytics to understand how visitors use our site so we can improve it.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold font-serif text-primary mb-3">Your Choices</h2>
                <p>
                  You can unsubscribe from marketing emails at any time using the link in any email we send. To
                  request access to, correction of, or deletion of your personal information, contact us at{' '}
                  <a href="mailto:eastwaresolutions@gmail.com" className="text-primary font-semibold hover:underline">
                    eastwaresolutions@gmail.com
                  </a>.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold font-serif text-primary mb-3">Contact Us</h2>
                <p>
                  If you have questions about this Privacy Policy, please reach out to us at{' '}
                  <a href="mailto:eastwaresolutions@gmail.com" className="text-primary font-semibold hover:underline">
                    eastwaresolutions@gmail.com
                  </a>{' '}
                  or 913-202-8188.
                </p>
              </section>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default PrivacyPage;
