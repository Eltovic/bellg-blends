import React from 'react';
import { Helmet } from 'react-helmet';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const FAQPage = () => {
  const faqs = [
    {
      question: 'How long does shipping take?',
      answer: 'We ship within 2-3 business days. Standard shipping takes 5-7 business days. Free shipping on orders over $50.'
    },
    {
      question: 'What are your teas made from?',
      answer: 'All our blends use 100% plant-based ingredients. We source from trusted suppliers and provide third-party testing for quality. Every ingredient is listed clearly on the product page with simple explanations of traditional uses.'
    },
    {
      question: 'How do I brew the perfect cup?',
      answer: 'Most of our blends work best with 1-2 teaspoons steeped in hot water (not boiling) for 5-7 minutes. Specific brewing instructions are included with each product and on the product detail page.'
    },
    {
      question: 'Can I return products?',
      answer: 'Yes, we offer a 30-day satisfaction guarantee. If you\'re not happy with your purchase, contact us for a full refund. Unopened products can be returned for any reason.'
    },
    {
      question: 'Are your teas safe during pregnancy?',
      answer: 'Some herbs are not recommended during pregnancy or while nursing. Please consult your healthcare provider before using any herbal products if you are pregnant, nursing, or taking medications.'
    },
    {
      question: 'Do you offer subscriptions?',
      answer: 'Yes! Subscribe to your favorite blends and save 15%. You can pause, skip, or cancel anytime. Subscriptions ship automatically on your chosen schedule.'
    },
    {
      question: 'How should I store my teas?',
      answer: 'Store in a cool, dry place away from direct sunlight. Keep the bag sealed between uses to maintain freshness. Most blends stay fresh for 12-18 months when stored properly.'
    },
    {
      question: 'Do your teas contain caffeine?',
      answer: 'Most of our blends are naturally caffeine-free. If a blend contains any caffeine-containing ingredients (like green tea), it will be clearly noted on the product page.'
    },
    {
      question: 'Can I take these with medications?',
      answer: 'Some herbs can interact with medications. Always consult your healthcare provider before adding herbal supplements to your routine, especially if you take prescription medications.'
    },
    {
      question: 'What makes your teas different?',
      answer: 'We focus on transparency and honesty. No medical claims, no confusing jargon. Just clear information about plant-based ingredients and their traditional uses, so you can make informed choices about your wellness.'
    }
  ];

  return (
    <>
      <Helmet>
        <title>FAQ - Bells G Blends</title>
        <meta name="description" content="Common questions about our herbal teas, shipping, ingredients, brewing, and more." />
      </Helmet>

      <div className="min-h-screen flex flex-col">
        <Header />

        <main className="flex-1 py-12 bg-background">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-12">
              <h1 className="text-4xl md:text-5xl font-bold mb-4 font-serif" style={{ letterSpacing: '-0.02em', textWrap: 'balance' }}>
                Frequently asked questions
              </h1>
              <p className="text-lg text-muted-foreground">
                Find answers to common questions about our products and services
              </p>
            </div>

            <Accordion type="single" collapsible className="space-y-4">
              {faqs.map((faq, index) => (
                <AccordionItem key={index} value={`item-${index}`} className="border border-border rounded-xl px-6 bg-card">
                  <AccordionTrigger className="text-left font-semibold hover:no-underline">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>

            <div className="mt-12 p-8 bg-muted/50 rounded-2xl text-center">
              <h2 className="text-2xl font-bold mb-4 font-serif">Still have questions?</h2>
              <p className="text-muted-foreground mb-6">
                Our customer care team is here to help
              </p>
              <a href="mailto:support@bellsgblends.com" className="text-primary font-semibold hover:underline">
                support@bellsgblends.com
              </a>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default FAQPage;