import React from 'react';
import { Helmet } from 'react-helmet';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const TermsPage = () => {
  return (
    <>
      <Helmet>
        <title>Terms of Service — Bell G Blends</title>
        <meta name="description" content="The terms and conditions for using the Bell G Blends website and purchasing our products." />
      </Helmet>

      <div className="min-h-screen flex flex-col bg-background">
        <Header />

        <main className="flex-1 py-16">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="text-4xl md:text-5xl font-bold mb-2 font-serif text-primary" style={{ letterSpacing: '-0.02em' }}>
              Terms of Service
            </h1>
            <p className="text-sm text-muted-foreground mb-10">Last updated: June 9, 2026</p>

            <div className="prose prose-stone max-w-none space-y-8 text-foreground/80 leading-relaxed">
              <section>
                <h2 className="text-2xl font-bold font-serif text-primary mb-3">Orders & Payment</h2>
                <p>
                  By placing an order with Bell G Blends, you confirm that the information you provide is accurate
                  and that you are authorized to use the payment method provided. All prices are listed in USD and
                  are subject to change without notice.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold font-serif text-primary mb-3">Shipping</h2>
                <p>
                  Orders are typically processed within 2-3 business days. Standard shipping takes 5-7 business
                  days. Free shipping is available on orders over $50. We are not responsible for delays caused by
                  shipping carriers.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold font-serif text-primary mb-3">Returns & Refunds</h2>
                <p>
                  We offer a 30-day satisfaction guarantee on unopened products. If you're not satisfied with your
                  purchase, contact us at{' '}
                  <a href="mailto:eastwaresolutions@gmail.com" className="text-primary font-semibold hover:underline">
                    eastwaresolutions@gmail.com
                  </a>{' '}
                  to arrange a return or refund.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold font-serif text-primary mb-3">Product Disclaimer</h2>
                <p>
                  These statements have not been evaluated by the Food and Drug Administration. Our products are not
                  intended to diagnose, treat, cure, or prevent any disease. Bath and soak products are for external
                  use only — perform a patch test before first use, avoid contact with eyes, and discontinue use if
                  irritation occurs. Consult your physician before use if you are pregnant, nursing, or taking
                  medications.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold font-serif text-primary mb-3">Intellectual Property</h2>
                <p>
                  All content on this website — including text, graphics, logos, and product images — is the
                  property of Bell G Blends and may not be reproduced without permission.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold font-serif text-primary mb-3">Contact Us</h2>
                <p>
                  Questions about these Terms? Reach us at{' '}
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

export default TermsPage;
