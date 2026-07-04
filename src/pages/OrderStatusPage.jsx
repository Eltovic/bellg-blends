import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useParams, Link } from 'react-router-dom';
import { Package, Truck, CheckCircle, Clock, ArrowLeft, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const STATUS_STEPS = [
  { key: 'confirmed', label: 'Order Confirmed', icon: CheckCircle },
  { key: 'preparing', label: 'Preparing', icon: Package },
  { key: 'shipped', label: 'Shipped', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: CheckCircle },
];

const OrderStatusPage = () => {
  const { sessionId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`/api/order/${sessionId}`)
      .then(res => {
        if (!res.ok) throw new Error('Order not found');
        return res.json();
      })
      .then(setOrder)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [sessionId]);

  const currentStepIndex = order
    ? STATUS_STEPS.findIndex(s => s.key === order.status)
    : -1;

  return (
    <>
      <Helmet>
        <title>Order Status — Bell G Blends</title>
        <meta name="description" content="Track your Bell G Blends order status" />
      </Helmet>

      <div className="min-h-screen flex flex-col bg-background">
        <Header />

        <main className="flex-1 py-12">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
            <Link to="/shop" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-8 transition-colors group">
              <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
              Continue Shopping
            </Link>

            {loading && (
              <div className="text-center py-20">
                <Clock className="w-8 h-8 text-muted-foreground animate-spin mx-auto mb-4" />
                <p className="text-muted-foreground">Loading your order...</p>
              </div>
            )}

            {error && (
              <div className="text-center py-20">
                <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h2 className="text-2xl font-bold font-serif text-primary mb-2">Order Not Found</h2>
                <p className="text-muted-foreground mb-6">
                  We couldn't find this order. It may still be processing — please check back in a few minutes.
                </p>
                <Link to="/shop">
                  <Button className="rounded-full">Back to Shop</Button>
                </Link>
              </div>
            )}

            {order && (
              <>
                <div className="mb-8">
                  <p className="text-accent font-semibold uppercase tracking-widest text-sm mb-2">Order Status</p>
                  <h1 className="text-3xl md:text-4xl font-bold font-serif text-primary mb-1">
                    Thank you, {order.customerName}!
                  </h1>
                  <p className="text-muted-foreground">
                    Placed on {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>

                {/* Status tracker */}
                <div className="bg-card border border-border rounded-2xl p-6 mb-8">
                  <div className="flex items-center justify-between mb-6">
                    {STATUS_STEPS.map((step, i) => {
                      const Icon = step.icon;
                      const isActive = i <= currentStepIndex;
                      const isCurrent = i === currentStepIndex;
                      return (
                        <React.Fragment key={step.key}>
                          <div className="flex flex-col items-center text-center">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 transition-colors ${
                              isActive
                                ? isCurrent ? 'bg-accent text-accent-foreground' : 'bg-primary text-primary-foreground'
                                : 'bg-muted text-muted-foreground'
                            }`}>
                              <Icon className="w-5 h-5" />
                            </div>
                            <span className={`text-xs font-semibold ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
                              {step.label}
                            </span>
                          </div>
                          {i < STATUS_STEPS.length - 1 && (
                            <div className={`flex-1 h-0.5 mx-2 mb-6 ${i < currentStepIndex ? 'bg-primary' : 'bg-border'}`} />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>

                  {order.trackingNumber && (
                    <div className="bg-primary/5 border border-primary/10 rounded-xl p-4 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Tracking Number</p>
                        <p className="font-mono font-bold text-primary">{order.trackingNumber}</p>
                      </div>
                      <Truck className="w-6 h-6 text-accent" />
                    </div>
                  )}
                </div>

                {/* Order details */}
                <div className="bg-card border border-border rounded-2xl p-6 mb-8">
                  <h2 className="font-bold font-serif text-primary text-lg mb-4">Order Details</h2>
                  <div className="space-y-3 mb-4">
                    {order.lineItems?.map((item, i) => (
                      <div key={i} className="flex justify-between text-sm">
                        <span className="text-foreground">
                          {item.name} <span className="text-muted-foreground">x{item.quantity}</span>
                        </span>
                        <span className="font-semibold">${item.amount.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-border pt-3 flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span className="text-primary">${Number(order.amountTotal).toFixed(2)}</span>
                  </div>
                </div>

                {/* Shipping address */}
                {order.shippingAddress && (
                  <div className="bg-card border border-border rounded-2xl p-6">
                    <h2 className="font-bold font-serif text-primary text-lg mb-3">Shipping To</h2>
                    <p className="text-foreground leading-relaxed">
                      {order.customerName}<br />
                      {order.shippingAddress.line1}
                      {order.shippingAddress.line2 && <><br />{order.shippingAddress.line2}</>}<br />
                      {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postal_code}
                    </p>
                  </div>
                )}

                <div className="mt-8 text-center">
                  <p className="text-sm text-muted-foreground">
                    Questions? Email us at{' '}
                    <a href="mailto:support@bellgblends.com" className="text-accent hover:underline">
                      support@bellgblends.com
                    </a>
                  </p>
                </div>
              </>
            )}
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default OrderStatusPage;
