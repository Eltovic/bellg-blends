import React from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { ArrowRight, Heart, Leaf, ShieldCheck, Sparkles, MapPin, Phone, Mail, Instagram } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { motion } from 'framer-motion';

const values = [
  {
    icon: <Leaf className="w-6 h-6" />,
    title: 'Pure Ingredients',
    body: 'Every botanical is carefully selected for quality and efficacy. No fillers, no artificial additives — just nature.',
  },
  {
    icon: <Heart className="w-6 h-6" />,
    title: 'Made with Intention',
    body: 'Each blend is hand crafted in small batches to ensure freshness, potency, and genuine care in every pouch.',
  },
  {
    icon: <ShieldCheck className="w-6 h-6" />,
    title: 'Transparent Formulations',
    body: 'We list every ingredient. What you see is exactly what you get — complete honesty, no hidden fillers.',
  },
  {
    icon: <Sparkles className="w-6 h-6" />,
    title: 'Real Wellness Outcomes',
    body: 'Our blends are crafted with purpose — whether you\'re supporting respiratory health, metabolism, or deep rest.',
  },
];

const AboutPage = () => {
  return (
    <>
      <Helmet>
        <title>About Us — Bell G Blends</title>
        <meta name="description" content="Learn the story behind Bell G Blends — handcrafted herbal teas and bath rituals made with love in Overland Park, KS." />
      </Helmet>

      <div className="min-h-screen flex flex-col bg-background">
        <Header />

        <main className="flex-1">

          {/* Hero */}
          <section className="bg-primary py-20 px-4 text-center relative overflow-hidden">
            <div className="absolute inset-0 opacity-10 bg-botanical-pattern" />
            <div className="relative z-10 max-w-3xl mx-auto">
              <p className="text-accent font-semibold uppercase tracking-widest text-sm mb-3">Our Story</p>
              <h1 className="text-5xl md:text-6xl font-bold font-serif text-background mb-4">
                Crafted for Balance, Beauty & Body Wellness
              </h1>
              <p className="text-background/70 text-lg max-w-xl mx-auto">
                Bell G Blends was born from a simple belief — your body deserves intentional care, and daily rituals can be the most powerful form of self-love.
              </p>
            </div>
          </section>

          {/* Mission */}
          <section className="py-24 bg-background">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                >
                  <p className="text-accent font-semibold uppercase tracking-widest text-sm mb-4">Why We Started</p>
                  <h2 className="text-4xl font-bold font-serif text-primary mb-6">A Ritual for Every Body</h2>
                  <p className="text-lg text-muted-foreground leading-relaxed mb-4">
                    Bell G Blends started as a personal wellness journey — a search for natural, effective ways to support the body without harsh chemicals or synthetic additives.
                  </p>
                  <p className="text-lg text-muted-foreground leading-relaxed mb-4">
                    What began in a small Kansas City kitchen became a growing collection of purposeful blends designed to serve real wellness needs: respiratory support, metabolic balance, skin care, muscle recovery, and deep rest.
                  </p>
                  <p className="text-lg text-muted-foreground leading-relaxed mb-8">
                    Today, Bell G Blends is proudly based in Overland Park, KS — serving customers at local flea markets, events, and online. Every product is still made by hand, in small batches, with love.
                  </p>
                  <Link to="/shop">
                    <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-6">
                      Explore the Collection <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </Link>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 }}
                  className="grid grid-cols-2 gap-4"
                >
                  {[
                    { emoji: '🌿', label: 'Natural Botanicals', sub: '100% plant-based' },
                    { emoji: '🛁', label: 'Bath Rituals', sub: 'Soak & restore' },
                    { emoji: '🍵', label: 'Herbal Teas', sub: 'Sip with purpose' },
                    { emoji: '🎁', label: 'Curated Kits', sub: 'Perfect for gifting' },
                  ].map((item, i) => (
                    <div key={i} className="bg-primary/5 border border-primary/10 rounded-2xl p-6 text-center">
                      <span className="text-4xl mb-3 block">{item.emoji}</span>
                      <p className="font-bold text-primary font-serif">{item.label}</p>
                      <p className="text-sm text-muted-foreground">{item.sub}</p>
                    </div>
                  ))}
                </motion.div>
              </div>
            </div>
          </section>

          {/* Values */}
          <section className="py-24 bg-muted/40 border-y border-border/50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-16">
                <p className="text-accent font-semibold uppercase tracking-widest text-sm mb-3">What We Stand For</p>
                <h2 className="text-4xl font-bold font-serif text-primary">Our Values</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {values.map((v, i) => (
                  <motion.div
                    key={v.title}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-card border border-border rounded-2xl p-6 text-center shadow-sm"
                  >
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary mx-auto mb-4">
                      {v.icon}
                    </div>
                    <h3 className="font-bold font-serif text-primary mb-2">{v.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{v.body}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* Contact */}
          <section className="py-24 bg-background">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
              <p className="text-accent font-semibold uppercase tracking-widest text-sm mb-3">Get In Touch</p>
              <h2 className="text-4xl font-bold font-serif text-primary mb-10">We'd Love to Hear from You</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                {[
                  { icon: <MapPin className="w-5 h-5 text-accent" />, label: 'Location', value: '12641 Antioch Road Suite #1067\nOverland Park, KS 66213' },
                  { icon: <Phone className="w-5 h-5 text-accent" />, label: 'Phone', value: '913-202-8188', href: 'tel:9132028188' },
                  { icon: <Mail className="w-5 h-5 text-accent" />, label: 'Email', value: 'eastwaresolutions@gmail.com', href: 'mailto:eastwaresolutions@gmail.com' },
                  { icon: <Instagram className="w-5 h-5 text-accent" />, label: 'Instagram', value: '@bellgblends', href: 'https://instagram.com/bellgblends' },
                ].map((c) => (
                  <div key={c.label} className="bg-primary/5 border border-primary/10 rounded-xl p-4 flex items-start gap-4">
                    <div className="mt-0.5">{c.icon}</div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">{c.label}</p>
                      {c.href ? (
                        <a href={c.href} className="text-primary font-medium hover:text-accent transition-colors whitespace-pre-line">{c.value}</a>
                      ) : (
                        <p className="text-primary font-medium whitespace-pre-line">{c.value}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-8 text-xs text-muted-foreground">
                These statements have not been evaluated by the Food and Drug Administration. This product is not intended to diagnose, treat, cure, or prevent any disease.
              </p>
            </div>
          </section>

        </main>
        <Footer />
      </div>
    </>
  );
};

export default AboutPage;
