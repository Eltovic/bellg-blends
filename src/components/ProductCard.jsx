import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '@/hooks/useCart';
import { useStock } from '@/hooks/useStock';
import { toast } from 'sonner';
import { ShoppingCart, Check } from 'lucide-react';

const ProductCard = ({ product }) => {
  const { addItem } = useCart();
  const { isOutOfStock } = useStock();
  const [added, setAdded] = React.useState(false);

  const allSizesOut = product.prices
    ? isOutOfStock(product.id, 'small') && isOutOfStock(product.id, 'large')
    : isOutOfStock(product.id);

  // Determine display price
  const displayPrice = product.price
    ? `$${product.price}`
    : product.prices
    ? `From $${product.prices.small}`
    : null;

  const originalPrice = product.originalPrice ? `$${product.originalPrice}` : null;

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const cartItem = product.prices
      ? { ...product, id: `${product.id}-small`, name: `${product.name} (Small)`, price: product.prices.small, stripePriceId: product.stripePrices?.small }
      : { ...product, price: product.price, stripePriceId: product.stripePriceId };
    addItem(cartItem, 1);
    setAdded(true);
    toast.success(`${product.name} added to cart!`);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <Link
      to={`/product/${product.id}`}
      className="group relative flex flex-col h-full bg-card border border-border/60 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-400"
    >

      {/* Image / Gradient area */}
      <div className={`relative aspect-[4/3] bg-gradient-to-br ${product.gradient || 'from-primary to-secondary'} flex flex-col items-center justify-center p-6 text-white overflow-hidden`}>

        {/* Subtle pattern overlay */}
        <div className="absolute inset-0 opacity-10 bg-botanical-pattern" />

        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="absolute inset-0 w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <>
            <span className="text-5xl mb-3 relative z-10 group-hover:scale-110 transition-transform duration-500">
              {product.emoji || '🌿'}
            </span>
            {product.type && (
              <span className="relative z-10 text-xs font-semibold uppercase tracking-widest bg-white/20 px-3 py-1 rounded-full">
                {product.type}
              </span>
            )}
          </>
        )}

        {/* Category badge */}
        <div className="absolute top-3 left-3">
          <span className="bg-black/30 backdrop-blur-sm text-white text-xs font-semibold px-2.5 py-1 rounded-full border border-white/20">
            {product.category}
          </span>
        </div>

        {/* Special badge */}
        {product.badge && (
          <div className="absolute top-3 right-3">
            <span className="bg-accent text-accent-foreground text-xs font-bold px-2.5 py-1 rounded-full shadow-md">
              {product.badge}
            </span>
          </div>
        )}

        {/* Savings badge for bundles */}
        {product.savings && !allSizesOut && (
          <div className="absolute bottom-3 left-3">
            <span className="bg-green-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">
              Save ${product.savings}
            </span>
          </div>
        )}

        {/* Sold out overlay */}
        {allSizesOut && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
            <span className="bg-white text-primary font-bold text-sm px-4 py-2 rounded-full shadow-lg">
              Sold Out
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-5">
        <p className="text-accent text-xs font-semibold uppercase tracking-widest mb-1">{product.tagline}</p>
        <h3 className="font-bold text-lg font-serif text-primary mb-2 leading-tight">{product.name}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2 mb-3 flex-1">
          {product.description}
        </p>

        {/* Ingredients preview */}
        {product.ingredients && (
          <p className="text-xs text-muted-foreground/70 italic mb-3 line-clamp-1">
            {product.ingredients}
          </p>
        )}

        {/* Includes list for kits/bundles */}
        {product.includes && (
          <ul className="text-xs text-muted-foreground space-y-0.5 mb-3">
            {product.includes.slice(0, 3).map((item, i) => (
              <li key={i} className="flex items-center gap-1.5">
                <Check className="w-3 h-3 text-accent flex-shrink-0" />
                {item}
              </li>
            ))}
            {product.includes.length > 3 && (
              <li className="text-accent font-medium">+ {product.includes.length - 3} more items</li>
            )}
          </ul>
        )}

        {/* Benefits */}
        {product.benefits && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {product.benefits.map(b => (
              <span key={b} className="text-xs bg-primary/8 text-primary px-2 py-0.5 rounded-full border border-primary/15 font-medium">
                {b}
              </span>
            ))}
          </div>
        )}

        {/* Price + Cart */}
        <div className="flex items-center justify-between mt-auto pt-4 border-t border-border/50">
          <div>
            <span className="text-2xl font-bold font-serif text-foreground">{displayPrice}</span>
            {originalPrice && (
              <span className="text-sm text-muted-foreground line-through ml-2">{originalPrice}</span>
            )}
            {product.prices && (
              <p className="text-xs text-muted-foreground">Large: ${product.prices.large}</p>
            )}
          </div>
          {allSizesOut ? (
            <span className="px-4 py-2 rounded-full text-sm font-semibold bg-muted text-muted-foreground">
              Sold Out
            </span>
          ) : (
            <button
              onClick={handleAddToCart}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-300 ${
                added
                  ? 'bg-green-500 text-white scale-95'
                  : 'bg-primary text-primary-foreground hover:bg-accent hover:text-accent-foreground hover:scale-105'
              }`}
            >
              {added ? <Check className="w-4 h-4" /> : <ShoppingCart className="w-4 h-4" />}
              {added ? 'Added!' : 'Add'}
            </button>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
