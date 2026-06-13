import React from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const CancelPage = () => {
  return (
    <>
      <Helmet>
        <title>Payment Cancelled - Bells G Blends</title>
        <meta name="description" content="Your payment was cancelled" />
      </Helmet>

      <div className="min-h-screen flex flex-col">
        <Header />

        <main className="flex-1 py-20 bg-background flex items-center justify-center">
          <div className="max-w-2xl mx-auto px-4 text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-yellow-100 rounded-full mb-6">
              <XCircle className="w-12 h-12 text-yellow-600" />
            </div>
            <h1 className="text-4xl font-bold mb-4 font-serif" style={{ letterSpacing: '-0.02em', textWrap: 'balance' }}>
              Payment cancelled
            </h1>
            <p className="text-lg text-muted-foreground mb-8">
              Your payment was not completed. Your cart items are still saved if you'd like to try again.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/cart">
                <Button size="lg" className="transition-all duration-200 active:scale-[0.98]">
                  Return to cart
                </Button>
              </Link>
              <Link to="/shop">
                <Button size="lg" variant="outline" className="transition-all duration-200 active:scale-[0.98]">
                  Continue shopping
                </Button>
              </Link>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default CancelPage;