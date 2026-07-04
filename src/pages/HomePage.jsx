import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, ShieldCheck, Heart, Sparkles, Droplets, Star, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { featuredProducts } from '@/data/products';
import { motion } from 'framer-motion';

const categoryShowcase = [
  {
    title: 'Signature Blends',
    subtitle: 'Sip the tea that works.',
    description: 'Three purposeful herbal blends crafted for clarity, calm, and balance.',
    icon: '🍵',
    color: 'bg-emerald-600',
    link: '/shop?category=Signature+Blends',
  },
  {
    title: 'Bath & Soak Blends',
    subtitle: 'Your body deserves this.',
    description: 'Mineral-rich soaks and floral bath teas for deep rest and radiant skin.',
    icon: '🛁',
    color: 'bg-violet-800',
    link: '/shop?category=Bath+%26+Soak+Blends',
  },
  {
    title: 'Kits & Bundles',
    subtitle: 'Everything you need.',
    description: 'Curated kits for gifting or treating yourself to the full Bell G experience.',
    icon: '✨',
    color: 'bg-amber-800',
    link: '/shop?category=Kits',
  },
];

const routineSteps = [
  { step: '01', title: 'Choose Your Blend', body: 'Browse our signature herbal teas or bath soaks. Each blend is crafted for a specific wellness need.', icon: '🌿' },
  { step: '02', title: 'Brew or Draw', body: 'Steep your tea for 5–10 minutes or add a scoop of soak to warm bathwater and let the botanicals work.', icon: '💧' },
  { step: '03', title: 'Slow Down & Restore', body: 'Sip mindfully. Soak deeply. Let your body absorb the goodness of every carefully chosen ingredient.', icon: '🌙' },
];

const testimonials = [
  { name: 'Jasmine R.', text: 'The Cooling Bloom tea is my everyday routine now. I feel so much more balanced since I started drinking it.', stars: 5 },
  { name: 'Tamara W.', text: "Melt Mode Mineral Soak after a long day? Life-changing. My muscles thank me every time.", stars: 5 },
  { name: 'Keisha M.', text: "The Sip & Soak Gift Set was the perfect self-care gift. Everything was thoughtfully packaged and the quality is incredible.", stars: 5 },
];

const ProductShowcaseCard = ({ product, index }) => {
  const price = product.price ?? product.prices?.small;
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <Link to={`/shop`} className="group block">
        <div className={`relative aspect-[3/4] rounded-2xl bg-gradient-to-br ${product.gradient} overflow-hidden shadow-lg group-hover:shadow-2xl transition-all duration-500`}>
          {product.image_url && (
            <img
              src={product.image_url}
              alt={product.name}
              className="absolute inset-0 w-full h-full object-cover"
              loading="lazy"
            />
          )}
          <div className={`absolute inset-0 flex flex-col items-center justify-center p-6 text-white text-center ${product.image_url ? 'bg-black/35' : ''}`}>
            {!product.image_url && <span className="text-5xl mb-4">{product.emoji}</span>}
            <span className="text-xs font-semibold uppercase tracking-widest mb-2 opacity-80">{product.category}</span>
            {product.badge && (
              <span className="bg-white/20 backdrop-blur-sm text-white text-xs font-bold px-3 py-1 rounded-full mb-3 border border-white/30">
                {product.badge}
              </span>
            )}
            <h3 className="text-xl font-bold font-serif mb-2 leading-tight text-white">{product.name}</h3>
            <p className="text-sm opacity-80 leading-relaxed line-clamp-2 mb-4">{product.tagline}</p>
            <div className="mt-auto">
              <span className="text-2xl font-bold">
                {product.prices ? `From $${product.prices.small}` : `$${product.price}`}
              </span>
            </div>
          </div>
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
          <div className="absolute bottom-4 left-0 right-0 flex justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
            <span className="bg-white text-primary text-xs font-bold px-4 py-2 rounded-full shadow-lg">
              View Details →
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

const HomePage = () => {
  return (
    <>
      <Helmet>
        <title>Bell G Blends | Sip. Soak. Slow Down.</title>
        <meta name="description" content="Handcrafted herbal tea and bath blends. Small batch, hand blended, and made with love in Overland Park, KS." />
      </Helmet>

      <div className="min-h-screen flex flex-col bg-background">
        <Header />

        <main className="flex-1">

          {/* ── HERO ─────────────────────────────────────────────────────── */}
          <section className="relative min-h-[95dvh] flex items-center overflow-hidden bg-primary">
            {/* Background photo */}
            <img
              src="/images/products/hero.jpg"
              alt=""
              className="absolute inset-0 w-full h-full object-cover"
            />
            {/* Dark overlay for text contrast */}
            <div className="absolute inset-0 bg-primary/80" />
            {/* Botanical dot pattern overlay */}
            <div className="absolute inset-0 opacity-10 bg-botanical-pattern" />
            {/* Radial glow */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_60%_50%,hsl(43,75%,31%,0.25),transparent)]" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 relative z-10 w-full">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                {/* Left: copy */}
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className="text-primary-foreground"
                >
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="inline-flex items-center gap-2 bg-accent/20 border border-accent/30 text-accent px-4 py-2 rounded-full text-xs font-semibold tracking-widest uppercase mb-8"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Small Batch · Hand Blended · Made with Love
                  </motion.div>

                  <h1 className="text-6xl md:text-8xl font-bold leading-[1.05] mb-6 font-serif text-background" style={{ letterSpacing: '-0.02em' }}>
                    Sip.<br />Soak.<br />
                    <span className="text-accent">Slow Down.</span>
                  </h1>

                  <p className="text-lg md:text-xl text-background/80 leading-relaxed mb-10 max-w-md font-light">
                    Handcrafted herbal teas and bath blends designed to support your body's natural balance — one blend at a time.
                  </p>

                  <div className="flex flex-col sm:flex-row gap-4">
                    <Link to="/shop">
                      <Button size="lg" className="w-full sm:w-auto bg-accent hover:bg-accent/90 text-accent-foreground text-base h-14 px-8 rounded-full shadow-xl shadow-accent/20 transition-all duration-300 hover:scale-105">
                        Shop the Collection
                        <ArrowRight className="ml-2 w-5 h-5" />
                      </Button>
                    </Link>
                    <Link to="/about">
                      <Button size="lg" variant="ghost" className="w-full sm:w-auto text-background border border-background/30 hover:bg-background/10 text-base h-14 px-8 rounded-full transition-all duration-300">
                        Our Story
                      </Button>
                    </Link>
                  </div>

                  <div className="mt-12 flex items-center gap-6">
                    <div className="flex -space-x-2">
                      {['🌿','🌸','🛁'].map((e,i) => (
                        <div key={i} className="w-9 h-9 rounded-full bg-accent/20 border-2 border-primary flex items-center justify-center text-base">{e}</div>
                      ))}
                    </div>
                    <p className="text-sm text-background/70">
                      <span className="text-background font-semibold">500+</span> customers on their wellness journey
                    </p>
                  </div>
                </motion.div>

                {/* Right: category cards */}
                <motion.div
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
                  className="hidden lg:grid grid-cols-2 gap-4"
                >
                  {categoryShowcase.map((cat, i) => (
                    <Link
                      key={cat.title}
                      to={cat.link}
                      className={`group ${i === 2 ? 'col-span-2' : ''}`}
                    >
                      <div className={`${cat.color} rounded-2xl p-6 text-white h-full hover:scale-105 transition-transform duration-300 cursor-pointer ${i === 2 ? 'flex items-center gap-6' : ''}`}>
                        <span className="text-4xl mb-3 block">{cat.icon}</span>
                        <div>
                          <h3 className="font-bold font-serif text-lg mb-1 text-white">{cat.title}</h3>
                          <p className="text-sm opacity-80 leading-relaxed">{cat.subtitle}</p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </motion.div>
              </div>
            </div>

            {/* Scroll cue */}
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="absolute bottom-8 left-1/2 -translate-x-1/2 text-background/40"
            >
              <ChevronDown className="w-6 h-6" />
            </motion.div>
          </section>

          {/* ── BRAND STRIP ──────────────────────────────────────────────── */}
          <div className="bg-accent py-4 overflow-hidden">
            <div className="flex animate-marquee whitespace-nowrap">
              {Array(6).fill(['🌿 Small Batch', '✦ Hand Blended', '🌸 Made with Love', '✦ Natural Botanicals', '🛁 Bath Soaks', '✦ Overland Park, KS']).flat().map((item, i) => (
                <span key={i} className="text-accent-foreground text-sm font-semibold tracking-wider mx-6">{item}</span>
              ))}
            </div>
          </div>

          {/* ── FEATURED PRODUCTS ────────────────────────────────────────── */}
          <section className="py-24 bg-background">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-16">
                <motion.p
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  className="text-accent font-semibold uppercase tracking-widest text-sm mb-3"
                >
                  Fan Favorites
                </motion.p>
                <motion.h2
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="text-4xl md:text-5xl font-bold font-serif text-primary mb-4"
                >
                  Discover the Collection
                </motion.h2>
                <motion.p
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 }}
                  className="text-lg text-muted-foreground max-w-xl mx-auto"
                >
                  Explore our most-loved blends and kits — each one crafted with purpose and care.
                </motion.p>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {featuredProducts.map((product, index) => (
                  <ProductShowcaseCard key={product.id} product={product} index={index} />
                ))}
              </div>

              <div className="text-center mt-12">
                <Link to="/shop">
                  <Button variant="outline" size="lg" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground rounded-full px-8 h-12 transition-all duration-300">
                    View Full Collection
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </section>

          {/* ── HOW IT WORKS ─────────────────────────────────────────────── */}
          <section className="py-24 bg-muted/40 border-y border-border/50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-16">
                <p className="text-accent font-semibold uppercase tracking-widest text-sm mb-3">Your Routine</p>
                <h2 className="text-4xl md:text-5xl font-bold font-serif text-primary">How It Works</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {routineSteps.map((step, i) => (
                  <motion.div
                    key={step.step}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.15 }}
                    className="text-center group"
                  >
                    <div className="relative inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 border border-primary/20 mb-6 group-hover:bg-primary/20 transition-colors">
                      <span className="text-3xl">{step.icon}</span>
                      <span className="absolute -top-2 -right-2 bg-accent text-accent-foreground text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center">
                        {step.step}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold font-serif text-primary mb-3">{step.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">{step.body}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* ── BRAND STORY ──────────────────────────────────────────────── */}
          <section className="py-24 bg-background">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                >
                  <p className="text-accent font-semibold uppercase tracking-widest text-sm mb-4">Our Philosophy</p>
                  <h2 className="text-4xl md:text-5xl font-bold font-serif text-primary mb-6 leading-tight">
                    Crafted for Balance, Beauty & Body Wellness
                  </h2>
                  <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                    At Bell G Blends, we believe true wellness comes from honoring your body's need to rest and restore. Every blend is thoughtfully crafted using premium natural botanicals — no artificial additives, no shortcuts.
                  </p>
                  <p className="text-lg text-muted-foreground leading-relaxed mb-8">
                    Whether you're sipping our signature herbal infusions or soaking in our mineral-rich bath blends, our mission is simple: give you the tools to build meaningful daily routines that work.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                    {[
                      { icon: <Leaf className="w-5 h-5" />, label: '100% Natural Botanicals' },
                      { icon: <Droplets className="w-5 h-5" />, label: 'Restorative Bath Soaks' },
                      { icon: <Heart className="w-5 h-5" />, label: 'Made with Love in KS' },
                    ].map((item) => (
                      <div key={item.label} className="flex items-center gap-3 p-4 bg-primary/5 rounded-xl border border-primary/10">
                        <div className="text-accent">{item.icon}</div>
                        <span className="text-sm font-semibold text-primary">{item.label}</span>
                      </div>
                    ))}
                  </div>
                  <Link to="/about">
                    <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground rounded-full px-6">
                      Read Our Story <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </Link>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 }}
                  className="relative"
                >
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { color: 'from-emerald-700 to-green-900', emoji: '🌿', label: 'Herbal Teas', image: '/images/products/clear-it-out.jpg' },
                      { color: 'from-violet-700 to-purple-900', emoji: '🛁', label: 'Bath Soaks', image: '/images/products/melt-mode.jpg' },
                      { color: 'from-amber-700 to-orange-900', emoji: '🎁', label: 'Gift Kits', image: '/images/products/bundle-all-kits.jpg' },
                      { color: 'from-rose-600 to-pink-900', emoji: '🌸', label: 'Wellness Blends', image: '/images/products/velvet-petal.jpg' },
                    ].map((item, i) => (
                      <div key={i} className={`relative aspect-square rounded-2xl overflow-hidden bg-gradient-to-br ${item.color} flex flex-col items-center justify-center text-white shadow-lg`}>
                        <img src={item.image} alt={item.label} className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
                        <div className="absolute inset-0 bg-black/30" />
                        <span className="relative text-4xl mb-2">{item.emoji}</span>
                        <span className="relative text-sm font-semibold">{item.label}</span>
                      </div>
                    ))}
                  </div>
                  <div className="absolute -bottom-4 -right-4 bg-accent text-accent-foreground rounded-2xl p-4 shadow-xl hidden sm:block">
                    <ShieldCheck className="w-8 h-8 mb-1" />
                    <p className="text-xs font-bold">100% Natural</p>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>

          {/* ── TESTIMONIALS ─────────────────────────────────────────────── */}
          <section className="py-24 bg-primary">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-16">
                <p className="text-accent font-semibold uppercase tracking-widest text-sm mb-3">Community Love</p>
                <h2 className="text-4xl font-bold font-serif text-background">What Our Customers Say</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {testimonials.map((t, i) => (
                  <motion.div
                    key={t.name}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-background/10 backdrop-blur-sm rounded-2xl p-6 border border-background/10"
                  >
                    <div className="flex gap-1 mb-4">
                      {Array(t.stars).fill(0).map((_, i) => <Star key={i} className="w-4 h-4 fill-accent text-accent" />)}
                    </div>
                    <p className="text-background/90 leading-relaxed mb-4 italic">"{t.text}"</p>
                    <p className="text-accent font-semibold text-sm">— {t.name}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* ── CTA BANNER ───────────────────────────────────────────────── */}
          <section className="py-20 bg-background border-t border-border/50">
            <div className="max-w-3xl mx-auto px-4 text-center">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <span className="text-5xl mb-4 block">🌿</span>
                <h2 className="text-4xl md:text-5xl font-bold font-serif text-primary mb-4">
                  Ready to Start Your Routine?
                </h2>
                <p className="text-lg text-muted-foreground mb-8">
                  Every blend is small batch, hand crafted, and made with love in Overland Park, KS.
                </p>
                <Link to="/shop">
                  <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground h-14 px-10 rounded-full text-base shadow-xl shadow-primary/20 transition-all duration-300 hover:scale-105">
                    Shop Bell G Blends
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
              </motion.div>
            </div>
          </section>

        </main>

        <Footer />
      </div>
    </>
  );
};

export default HomePage;
