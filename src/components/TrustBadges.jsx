import React from 'react';
import { Leaf, Users, Shield } from 'lucide-react';

const TrustBadges = () => {
  const badges = [
    {
      icon: Leaf,
      title: 'Real ingredients',
      description: 'Pure plant-based blends'
    },
    {
      icon: Shield,
      title: 'Quality tested',
      description: 'Third-party verified'
    },
    {
      icon: Users,
      title: 'Community trusted',
      description: 'Thousands of happy customers'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      {badges.map((badge, index) => {
        const Icon = badge.icon;
        return (
          <div key={index} className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-4">
              <Icon className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-semibold text-lg mb-2">{badge.title}</h3>
            <p className="text-sm text-muted-foreground">{badge.description}</p>
          </div>
        );
      })}
    </div>
  );
};

export default TrustBadges;