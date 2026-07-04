import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useCart } from '@/hooks/useCart';

const SuccessPage = () => {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const { clearCart } = useCart();

  useEffect(() => {
    const fetchSession = async () => {
      if (!sessionId) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`/api/session/${sessionId}`);
        const data = await response.json();
        setSession(data);
        clearCart();
      } catch (error) {
        console.error('Failed to fetch session:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  return (
    <>
      <Helmet>
        <title>Order Confirmed - Bells G Blends</title>
        <meta name="description" content="Your order has been confirmed" />
      </Helmet>

      <div className="min-h-screen flex flex-col">
        <Header />

        <main className="flex-1 py-20 bg-background">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            {loading ? (
              <div className="text-center">
                <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-muted-foreground">Confirming your order...</p>
              </div>
            ) : (
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6">
                  <CheckCircle className="w-12 h-12 text-green-600" />
                </div>
                <h1 className="text-4xl font-bold mb-4 font-serif" style={{ letterSpacing: '-0.02em', textWrap: 'balance' }}>
                  Order confirmed
                </h1>
                <p className="text-lg text-muted-foreground mb-8">
                  Thank you for your purchase. Your wellness journey starts now.
                </p>

                {session && (
                  <Card className="mb-8 text-left">
                    <CardContent className="p-6">
                      <div className="flex items-start space-x-4 mb-6">
                        <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center flex-shrink-0">
                          <Package className="w-6 h-6 text-accent" />
                        </div>
                        <div className="flex-1">
                          <h2 className="font-semibold text-lg mb-1">Order summary</h2>
                          <p className="text-sm text-muted-foreground capitalize">
                            Payment status: {session.status}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-primary">${session.amountTotal?.toFixed(2)}</p>
                        </div>
                      </div>

                      {session.customerEmail && (
                        <div className="bg-muted/50 rounded-lg p-4 mb-4">
                          <p className="text-sm text-muted-foreground mb-1">Confirmation sent to</p>
                          <p className="font-medium">{session.customerEmail}</p>
                        </div>
                      )}

                      {session.lineItems?.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-sm font-semibold">Items ordered:</p>
                          {session.lineItems.map((item, index) => (
                            <div key={index} className="flex justify-between text-sm">
                              <span className="text-muted-foreground">
                                {item.name} × {item.quantity}
                              </span>
                              <span className="font-medium">${item.amount.toFixed(2)}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                <div className="bg-accent/10 rounded-2xl p-6 mb-8">
                  <h3 className="font-semibold mb-2">What happens next?</h3>
                  <p className="text-sm text-muted-foreground">
                    We'll send you a shipping confirmation email with tracking information within 2-3 business days.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  {sessionId && (
                    <Link to={`/order/${sessionId}`}>
                      <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground transition-all duration-200 active:scale-[0.98]">
                        <Package className="w-4 h-4 mr-2" />
                        Track Your Order
                      </Button>
                    </Link>
                  )}
                  <Link to="/shop">
                    <Button size="lg" variant="outline" className="transition-all duration-200 active:scale-[0.98]">
                      Continue shopping
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default SuccessPage;
