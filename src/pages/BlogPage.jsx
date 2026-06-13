import React from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const BlogPage = () => {
  const articles = [
    {
      id: 1,
      title: 'Understanding herbal teas for better sleep',
      excerpt: 'Learn how chamomile, valerian root, and passionflower work together to support your natural sleep cycle.',
      date: '2026-04-15',
      category: 'Sleep',
      image: 'https://images.unsplash.com/photo-1597318181412-49af291f617f'
    },
    {
      id: 2,
      title: 'Natural support for digestive wellness',
      excerpt: 'Discover how ginger, peppermint, and fennel have been used traditionally to ease digestive discomfort.',
      date: '2026-04-10',
      category: 'Digestion',
      image: 'https://images.unsplash.com/photo-1610740654950-070baeb919ee'
    },
    {
      id: 3,
      title: 'Breathing easier with herbal support',
      excerpt: 'Explore the traditional uses of mullein, eucalyptus, and thyme for respiratory wellness.',
      date: '2026-04-05',
      category: 'Lungs',
      image: 'https://images.unsplash.com/photo-1654549037745-149dbe09b88a'
    },
    {
      id: 4,
      title: 'Building immunity naturally',
      excerpt: 'How elderberry, echinacea, and astragalus have been used to support immune function.',
      date: '2026-03-28',
      category: 'Immunity',
      image: 'https://images.unsplash.com/photo-1597318181412-49af291f617f'
    },
    {
      id: 5,
      title: 'Managing stress with adaptogens',
      excerpt: 'Understanding ashwagandha, holy basil, and rhodiola for stress management.',
      date: '2026-03-20',
      category: 'Stress',
      image: 'https://images.unsplash.com/photo-1610740654950-070baeb919ee'
    },
    {
      id: 6,
      title: 'Hormonal balance through herbs',
      excerpt: 'Traditional uses of red clover, vitex, and dong quai for hormonal support.',
      date: '2026-03-12',
      category: 'Hormones',
      image: 'https://images.unsplash.com/photo-1654549037745-149dbe09b88a'
    }
  ];

  return (
    <>
      <Helmet>
        <title>Wellness Blog - Bells G Blends</title>
        <meta name="description" content="Learn about natural wellness, herbal teas, and plant-based health support from our educational articles." />
      </Helmet>

      <div className="min-h-screen flex flex-col">
        <Header />

        <main className="flex-1 py-12 bg-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-12">
              <h1 className="text-4xl md:text-5xl font-bold mb-4 font-serif" style={{ letterSpacing: '-0.02em', textWrap: 'balance' }}>
                Wellness education
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl">
                Learn about natural wellness and how plant-based ingredients can support your health goals
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {articles.map(article => (
                <Card key={article.id} className="flex flex-col hover:shadow-lg transition-all duration-300">
                  <div className="aspect-video overflow-hidden rounded-t-xl">
                    <img
                      src={article.image}
                      alt={article.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <CardHeader>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-accent">{article.category}</span>
                      <div className="flex items-center text-xs text-muted-foreground">
                        <Calendar className="w-3 h-3 mr-1" />
                        {new Date(article.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                    </div>
                    <h3 className="font-bold text-xl font-serif" style={{ textWrap: 'balance' }}>
                      {article.title}
                    </h3>
                  </CardHeader>
                  <CardContent className="flex-1">
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {article.excerpt}
                    </p>
                  </CardContent>
                  <CardFooter>
                    <Button variant="ghost" className="w-full justify-between group">
                      Read more
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default BlogPage;