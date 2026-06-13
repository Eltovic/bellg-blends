import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useSearchParams } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { products, CATEGORIES } from '@/data/products';
import { motion, AnimatePresence } from 'framer-motion';

const categoryDescriptions = {
  'All': 'Everything we make — teas, soaks, kits, and bundles.',
  'Signature Blends': 'Three purposeful herbal blends crafted for specific wellness goals, in small or large resealable pouches.',
  'Bath & Soak Blends': 'Mineral-rich soaks and floral bath teas for deep rest and radiant skin.',
  'Kits': 'Curated wellness kits — perfect for gifting or treating yourself.',
  'Bundle Deals': 'Save more when you bundle your favorites together.',
};

const categoryEmojis = {
  'All': '🌿',
  'Signature Blends': '🍵',
  'Bath & Soak Blends': '🛁',
  'Kits': '✨',
  'Bundle Deals': '🎁',
};

const ShopPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);

  const filtered = selectedCategory === 'All'
    ? products
    : products.filter(p => p.category === selectedCategory);

  const handleCategory = (cat) => {
    setSelectedCategory(cat);
    if (cat === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ category: cat });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const cat = searchParams.get('category');
    if (cat && CATEGORIES.includes(cat)) setSelectedCategory(cat);
  }, [searchParams]);

  return (
    <>
      <Helmet>
        <title>Shop — Bell G Blends</title>
        <meta name="description" content="Browse our full collection of handcrafted herbal teas, bath soaks, kits, and bundle deals." />
      </Helmet>

      <div className="min-h-screen flex flex-col bg-background">
        <Header />

        <main className="flex-1">
          {/* Page Hero */}
          <div className="bg-primary py-16 px-4 text-center relative overflow-hidden">
            <div className="absolute inset-0 opacity-10 bg-botanical-pattern" />
            <div className="relative z-10 max-w-3xl mx-auto">
              <p className="text-accent font-semibold uppercase tracking-widest text-sm mb-3">The Collection</p>
              <h1 className="text-5xl md:text-6xl font-bold font-serif text-background mb-4" style={{ letterSpacing: '-0.02em' }}>
                The Botanical Collection
              </h1>
              <p className="text-background/70 text-lg max-w-xl mx-auto">
                Carefully crafted herbal blends and bath rituals — small batch, hand blended, made with love.
              </p>
            </div>
          </div>

          {/* Category Filter */}
          <div className="sticky top-20 z-30 bg-background/95 backdrop-blur-md border-b border-border shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-center overflow-x-auto hide-scrollbar gap-2 py-4">
                {CATEGORIES.map(cat => (
                  <button
                    key={cat}
                    onClick={() => handleCategory(cat)}
                    className={`flex items-center gap-2 whitespace-nowrap px-4 py-2 rounded-full text-sm font-semibold border transition-all duration-200 flex-shrink-0 ${
                      selectedCategory === cat
                        ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                        : 'bg-background text-foreground border-border hover:border-primary/50 hover:text-primary'
                    }`}
                  >
                    <span>{categoryEmojis[cat]}</span>
                    {cat}
                    {cat !== 'All' && (
                      <span className={`text-xs ml-1 ${selectedCategory === cat ? 'opacity-70' : 'opacity-50'}`}>
                        ({products.filter(p => p.category === cat).length})
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Category Description */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedCategory}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-3"
              >
                <span className="text-3xl">{categoryEmojis[selectedCategory]}</span>
                <div>
                  <h2 className="text-2xl font-bold font-serif text-primary">{selectedCategory}</h2>
                  <p className="text-muted-foreground text-sm">{categoryDescriptions[selectedCategory]}</p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Products Grid */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedCategory}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-6"
              >
                {filtered.map((product, index) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: index * 0.04 }}
                    className="h-full"
                  >
                    <ProductCard product={product} />
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>

            {filtered.length === 0 && (
              <div className="text-center py-24 text-muted-foreground">
                <p className="text-5xl mb-4">🌿</p>
                <p className="text-lg">No items in this category.</p>
              </div>
            )}
          </div>

          {/* Free Tasting Banner */}
          <div className="bg-accent/10 border-t border-accent/20 py-10 px-4">
            <div className="max-w-3xl mx-auto text-center">
              <p className="text-2xl font-bold font-serif text-primary mb-2">🫖 Free Tea Tasting Available</p>
              <p className="text-muted-foreground mb-1">Enjoy one complimentary 7 oz sample — additional sample cups just <strong>$2 each</strong>.</p>
              <p className="text-sm text-muted-foreground">Available at flea market events in Overland Park, KS.</p>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default ShopPage;
