import React from 'react';
import { Search, Coffee, Heart } from 'lucide-react';

const HowItWorks = () => {
  const steps = [
    {
      icon: Search,
      number: '01',
      title: 'Choose your wellness need',
      description: 'Browse our blends by category or health goal'
    },
    {
      icon: Coffee,
      number: '02',
      title: 'Brew your blend',
      description: 'Follow simple instructions for the perfect cup'
    },
    {
      icon: Heart,
      number: '03',
      title: 'Feel the difference',
      description: 'Experience natural support for your wellness journey'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
      {steps.map((step, index) => {
        const Icon = step.icon;
        return (
          <div key={index} className="relative">
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <span className="text-6xl font-bold text-primary/20 font-serif" style={{ letterSpacing: '-0.02em' }}>
                  {step.number}
                </span>
              </div>
              <div className="flex-1 pt-2">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-accent/20 rounded-xl mb-4">
                  <Icon className="w-6 h-6 text-accent" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default HowItWorks;