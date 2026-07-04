import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

let cachedStock = null;
let cacheTime = 0;
const CACHE_TTL = 60000;

export function useStock() {
  const [stock, setStock] = useState(cachedStock || {});
  const [loading, setLoading] = useState(!cachedStock);

  useEffect(() => {
    if (cachedStock && Date.now() - cacheTime < CACHE_TTL) {
      setStock(cachedStock);
      setLoading(false);
      return;
    }

    supabase
      .from('products')
      .select('id, stock_small, stock_large, stock_fixed, is_active')
      .then(({ data, error }) => {
        if (error || !data) {
          setLoading(false);
          return;
        }
        const map = {};
        for (const p of data) {
          map[p.id] = {
            small: p.stock_small,
            large: p.stock_large,
            fixed: p.stock_fixed,
            active: p.is_active,
          };
        }
        cachedStock = map;
        cacheTime = Date.now();
        setStock(map);
        setLoading(false);
      });
  }, []);

  const isOutOfStock = (productId, size) => {
    const s = stock[productId];
    if (!s) return false;
    if (!s.active) return true;
    if (size === 'small') return s.small !== null && s.small <= 0;
    if (size === 'large') return s.large !== null && s.large <= 0;
    return s.fixed !== null && s.fixed <= 0;
  };

  const getStock = (productId, size) => {
    const s = stock[productId];
    if (!s) return null;
    if (size === 'small') return s.small;
    if (size === 'large') return s.large;
    return s.fixed;
  };

  return { stock, loading, isOutOfStock, getStock };
}
