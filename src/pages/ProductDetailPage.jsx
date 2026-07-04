
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useParams, Link } from 'react-router-dom';
import { ShoppingCart, ArrowLeft, Droplets, Sparkles, Plus, AlertTriangle, Leaf, Coffee, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useCart } from '@/hooks/useCart';
import { useStock } from '@/hooks/useStock';
import { getProductById, getProductsByCategory } from '@/data/products';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

const ProductDetailPage = () => {
  const { id } = useParams();
  const product = getProductById(id);
  const hasSizes = !!product?.prices;
  const [size, setSize] = useState('small');
  const [quantity, setQuantity] = useState(1);
  const [userEmail, setUserEmail] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user?.email) setUserEmail(session.user.email);
    });
  }, []);
  const [selectedBlends, setSelectedBlends] = useState(
    () => product?.blendChoices?.map((c) => getProductsByCategory(c.category)[0]?.name) || []
  );
  const [subscribe, setSubscribe] = useState(false);
  const [subLoading, setSubLoading] = useState(false);
  const { addItem } = useCart();
  const { isOutOfStock } = useStock();
  const soldOut = hasSizes ? isOutOfStock(id, size) : isOutOfStock(id);
  const isSubscribable = product?.category === 'Signature Blends' || product?.category === 'Bath & Soak Blends';

  if (!product) {
    return (
      <>
        <Header />
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4 font-serif text-primary">Item Not Found</h2>
            <Link to="/shop">
              <Button className="bg-primary text-primary-foreground rounded-full">Return to Shop</Button>
            </Link>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  const unitPrice = hasSizes ? product.prices[size] : product.price;
  const stripePriceId = hasSizes ? product.stripePrices?.[size] : product.stripePriceId;
  const isKit = product.category === 'Kits';
  const isBundle = product.category === 'Bundle Deals';

  const blendSuffix = selectedBlends.length
    ? ` — ${product.blendChoices.map((c, i) => `${c.label}: ${selectedBlends[i]}`).join(', ')}`
    : '';

  const handleAddToCart = () => {
    const baseName = hasSizes
      ? `${product.name} (${size === 'small' ? 'Small' : 'Large'})`
      : product.name;

    const cartItem = {
      ...product,
      id: selectedBlends.length
        ? `${product.id}${hasSizes ? `-${size}` : ''}-${selectedBlends.join('-')}`
        : hasSizes
        ? `${product.id}-${size}`
        : product.id,
      name: `${baseName}${blendSuffix}`,
      price: unitPrice,
      stripePriceId,
    };

    addItem(cartItem, quantity);
    toast.success(`${quantity}x ${cartItem.name} added to cart`);
  };

  const handleSubscribe = async () => {
    setSubLoading(true);
    try {
      const response = await fetch('/api/create-subscription-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: `${product.name}${hasSizes ? ` (${size === 'small' ? 'Small' : 'Large'})` : ''}`,
          unitPrice,
          quantity,
          customerEmail: userEmail,
          successUrl: `${window.location.origin}/success?session_id={CHECKOUT_SESSION_ID}`,
          cancelUrl: window.location.href,
        }),
      });
      const data = await response.json();
      if (data.url) window.location.href = data.url;
      else toast.error('Failed to start subscription checkout');
    } catch {
      toast.error('Something went wrong');
    }
    setSubLoading(false);
  };

  return (
    <>
      <Helmet>
        <title>{`${product.name} | Bell G Blends`}</title>
        <meta name="description" content={product.description} />
      </Helmet>

      <div className="min-h-screen flex flex-col bg-background">
        <Header />

        <main className="flex-1 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Link to="/shop" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-8 transition-colors group">
              <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
              Back to Collection
            </Link>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 mb-20 items-start">
              {/* Image Section */}
              <div className={`aspect-square rounded-[2rem] overflow-hidden shadow-xl border border-border/50 relative group bg-gradient-to-br ${product.gradient || 'from-primary to-secondary'}`}>
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : (
                  <>
                    <div className="absolute inset-0 opacity-10 bg-botanical-pattern" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                      <span className="text-7xl mb-6 group-hover:scale-110 transition-transform duration-500">
                        {product.emoji || '🌿'}
                      </span>
                      <span className="text-primary-foreground font-serif font-bold text-3xl md:text-4xl tracking-wide opacity-95 text-balance">
                        {product.name}
                      </span>
                      {product.type && (
                        <span className="mt-4 text-xs font-semibold uppercase tracking-widest bg-white/20 text-white px-3 py-1 rounded-full">
                          {product.type}
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* Product Info */}
              <div className="flex flex-col justify-center">
                <div className="inline-flex items-center space-x-2 bg-accent/10 text-accent px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-6 w-fit border border-accent/20">
                  <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                  <span>{product.category}</span>
                </div>

                {product.tagline && (
                  <p className="text-accent text-sm font-semibold uppercase tracking-widest mb-2">{product.tagline}</p>
                )}

                <h1 className="text-4xl md:text-5xl font-bold mb-4 font-serif text-primary" style={{ letterSpacing: '-0.02em' }}>
                  {product.name}
                </h1>

                <p className="text-3xl font-bold text-foreground mb-6 font-serif">
                  ${unitPrice.toFixed(2)}
                  {product.originalPrice && (
                    <span className="text-lg text-muted-foreground line-through ml-3 font-sans">
                      ${product.originalPrice.toFixed(2)}
                    </span>
                  )}
                </p>

                <p className="text-lg text-foreground/80 leading-relaxed mb-8">
                  {product.description}
                </p>

                {product.benefits && (
                  <div className="flex flex-wrap gap-2 mb-8">
                    {product.benefits.map((b) => (
                      <span key={b} className="text-xs bg-primary/8 text-primary px-3 py-1 rounded-full border border-primary/15 font-medium">
                        {b}
                      </span>
                    ))}
                  </div>
                )}

                {/* Size selector */}
                {hasSizes && (
                  <div className="mb-8">
                    <p className="font-semibold text-primary mb-3">Size</p>
                    <div className="flex gap-3">
                      <button
                        onClick={() => setSize('small')}
                        className={`px-5 py-3 rounded-full border-2 text-sm font-semibold transition-colors ${
                          size === 'small'
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border text-foreground hover:border-primary/50'
                        }`}
                      >
                        Small — ${product.prices.small.toFixed(2)}
                      </button>
                      <button
                        onClick={() => setSize('large')}
                        className={`px-5 py-3 rounded-full border-2 text-sm font-semibold transition-colors ${
                          size === 'large'
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border text-foreground hover:border-primary/50'
                        }`}
                      >
                        Large — ${product.prices.large.toFixed(2)}
                      </button>
                    </div>
                  </div>
                )}

                {/* Blend selectors */}
                {product.blendChoices && (
                  <div className="mb-8 space-y-4">
                    <p className="font-semibold text-primary">Choose Your Blends</p>
                    {product.blendChoices.map((choice, i) => (
                      <div key={choice.label}>
                        <label className="block text-sm text-muted-foreground mb-1.5">{choice.label}</label>
                        <select
                          value={selectedBlends[i]}
                          onChange={(e) => {
                            const next = [...selectedBlends];
                            next[i] = e.target.value;
                            setSelectedBlends(next);
                          }}
                          className="w-full sm:w-auto min-w-[240px] px-4 py-3 rounded-full border-2 border-border bg-background text-sm font-semibold text-foreground focus:outline-none focus:border-primary"
                        >
                          {getProductsByCategory(choice.category).map((p) => (
                            <option key={p.id} value={p.name}>{p.name}</option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                )}

                {/* Subscribe & Save */}
                {isSubscribable && !soldOut && (
                  <div className="mb-8">
                    <div className="flex gap-3">
                      <button
                        onClick={() => setSubscribe(false)}
                        className={`flex-1 px-4 py-3 rounded-xl border-2 text-sm font-semibold transition-colors text-left ${
                          !subscribe ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/30'
                        }`}
                      >
                        <span className="block text-foreground">One-time purchase</span>
                        <span className="text-primary font-bold">${unitPrice.toFixed(2)}</span>
                      </button>
                      <button
                        onClick={() => setSubscribe(true)}
                        className={`flex-1 px-4 py-3 rounded-xl border-2 text-sm font-semibold transition-colors text-left relative ${
                          subscribe ? 'border-accent bg-accent/5' : 'border-border hover:border-accent/30'
                        }`}
                      >
                        <span className="absolute -top-2.5 right-3 bg-accent text-accent-foreground text-xs font-bold px-2 py-0.5 rounded-full">Save 10%</span>
                        <span className="flex items-center gap-1.5 text-foreground">
                          <RefreshCw className="w-3.5 h-3.5" /> Subscribe & Save
                        </span>
                        <span className="text-accent font-bold">${(unitPrice * 0.9).toFixed(2)}<span className="font-normal text-muted-foreground text-xs"> /month</span></span>
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="flex items-center border-2 border-border rounded-full h-14 w-full sm:w-36 bg-background">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-5 h-full text-foreground hover:text-primary transition-colors disabled:opacity-50"
                      disabled={quantity <= 1}
                      aria-label="Decrease quantity"
                    >
                      -
                    </button>
                    <span className="flex-1 text-center font-semibold text-lg">{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="px-5 h-full text-foreground hover:text-primary transition-colors"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  {subscribe ? (
                    <Button
                      onClick={handleSubscribe}
                      disabled={soldOut || subLoading}
                      className="w-full flex-1 h-14 rounded-full text-lg shadow-xl transition-all duration-300 active:scale-[0.98] bg-accent hover:bg-accent/90 text-accent-foreground shadow-accent/20"
                    >
                      <RefreshCw className={`w-5 h-5 mr-3 ${subLoading ? 'animate-spin' : ''}`} />
                      {subLoading ? 'Setting up...' : `Subscribe — $${(unitPrice * 0.9 * quantity).toFixed(2)}/mo`}
                    </Button>
                  ) : (
                    <Button
                      onClick={handleAddToCart}
                      disabled={soldOut}
                      className={`w-full flex-1 h-14 rounded-full text-lg shadow-xl transition-all duration-300 active:scale-[0.98] ${
                        soldOut
                          ? 'bg-muted text-muted-foreground cursor-not-allowed shadow-none'
                          : 'bg-primary hover:bg-primary/90 text-primary-foreground shadow-primary/20'
                      }`}
                    >
                      <ShoppingCart className="w-5 h-5 mr-3" />
                      {soldOut ? 'Sold Out' : 'Add to Cart'}
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Details Section */}
            <div className="border-t border-border/50 pt-16 grid grid-cols-1 md:grid-cols-2 gap-8">
              {product.ingredients && (
                <div className="bg-primary/5 rounded-3xl p-8 md:p-10">
                  <h2 className="text-2xl font-bold mb-4 font-serif text-primary flex items-center">
                    <Leaf className="w-5 h-5 mr-3 text-accent" />
                    Botanical Ingredients
                  </h2>
                  <p className="text-foreground/80 leading-relaxed text-lg mb-4">{product.ingredients}</p>
                  {product.flavorProfile && (
                    <p className="text-sm text-muted-foreground">
                      <span className="font-semibold text-primary">Flavor Profile: </span>
                      {product.flavorProfile}
                    </p>
                  )}
                  {product.bestFor && (
                    <p className="text-sm text-muted-foreground mt-2">
                      <span className="font-semibold text-primary">Best For: </span>
                      {product.bestFor}
                    </p>
                  )}
                </div>
              )}

              {product.includes && (
                <div className="bg-primary/5 rounded-3xl p-8 md:p-10">
                  <h2 className="text-2xl font-bold mb-4 font-serif text-primary flex items-center">
                    <Sparkles className="w-5 h-5 mr-3 text-accent" />
                    What's Included
                  </h2>
                  <ul className="space-y-2 text-foreground/80 text-lg">
                    {product.includes.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {product.brewing && (
                <div className="bg-muted/30 rounded-3xl p-8 md:p-10 border border-border/50">
                  <h2 className="text-2xl font-bold mb-4 font-serif text-primary flex items-center">
                    <Coffee className="w-5 h-5 mr-3 text-accent" />
                    Brewing Instructions
                  </h2>
                  <p className="text-foreground/80 leading-relaxed text-lg">{product.brewing}</p>
                </div>
              )}

              {product.safety && (
                <div className="bg-muted/30 rounded-3xl p-8 md:p-10 border border-border/50">
                  <h2 className="text-2xl font-bold mb-4 font-serif text-primary flex items-center">
                    <AlertTriangle className="w-5 h-5 mr-3 text-accent" />
                    Usage & Safety
                  </h2>
                  <p className="text-foreground/80 leading-relaxed text-lg">{product.safety}</p>
                </div>
              )}

              {!isKit && !isBundle && (
                <div className="bg-muted/30 rounded-3xl p-8 md:p-10 border border-border/50 flex items-start space-x-4">
                  <div className="p-2 bg-primary/10 rounded-full flex-shrink-0 mt-0.5">
                    <Droplets className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-primary mb-1">Hand Blended</p>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Crafted in small batches to ensure the highest quality and freshness for your wellness routine.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default ProductDetailPage;
