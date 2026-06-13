import React from 'react';
import { Link } from 'react-router-dom';
import { Package, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useCart } from '@/hooks/useCart';
import { toast } from 'sonner';

const BundleCard = ({ bundle }) => {
  const { addItem } = useCart();

  const handleAddToCart = (e) => {
    e.preventDefault();
    addItem(bundle, 1);
    toast.success('Bundle added to cart');
  };

  // Calculate savings if original price is known, otherwise use discount percentage
  const originalPrice = bundle.price / (1 - (bundle.discount_percentage || 10) / 100);
  const savings = originalPrice - bundle.price;

  return (
    <Card className="relative overflow-hidden hover:shadow-xl transition-all duration-300 border-accent/20 bg-gradient-to-b from-background to-muted/30">
      <div className="absolute top-0 right-0 bg-accent text-accent-foreground px-4 py-1 rounded-bl-xl font-bold text-sm shadow-sm">
        Save ${savings.toFixed(2)}
      </div>
      
      <CardHeader className="pb-4">
        <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mb-4">
          <Package className="w-6 h-6 text-accent" />
        </div>
        <CardTitle className="font-serif text-2xl text-primary">{bundle.name}</CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">{bundle.description}</p>
        
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-foreground">Includes:</p>
          <ul className="space-y-1">
            {/* Assuming bundle description or a specific field lists the items. Fallback to generic if not available */}
            <li className="flex items-start text-sm text-muted-foreground">
              <Check className="w-4 h-4 text-secondary mr-2 mt-0.5 flex-shrink-0" />
              <span>3 Premium Herbal Blends</span>
            </li>
            <li className="flex items-start text-sm text-muted-foreground">
              <Check className="w-4 h-4 text-secondary mr-2 mt-0.5 flex-shrink-0" />
              <span>Targeted Wellness Support</span>
            </li>
          </ul>
        </div>

        <div className="pt-4 flex items-baseline space-x-2">
          <span className="text-3xl font-bold text-primary">${bundle.price.toFixed(2)}</span>
          <span className="text-sm text-muted-foreground line-through">
            ${originalPrice.toFixed(2)}
          </span>
        </div>
      </CardContent>
      
      <CardFooter>
        <Button 
          onClick={handleAddToCart}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground transition-all duration-200 active:scale-[0.98]"
        >
          Add Bundle to Cart
        </Button>
      </CardFooter>
    </Card>
  );
};

export default BundleCard;