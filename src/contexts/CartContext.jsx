import React, { createContext, useState, useEffect } from 'react';
import { products } from '@/data/products';

export const CartContext = createContext();

const refreshCartPriceIds = (cartItems) => {
  return cartItems.map(item => {
    const baseId = item.id?.replace(/-small$|-large$/, '').replace(/-[^-]+-[^-]+$/, '');
    const product = products.find(p => p.id === baseId);
    if (!product) return item;
    const isSmall = item.id?.endsWith('-small');
    const isLarge = item.id?.endsWith('-large');
    if (product.stripePrices) {
      const size = isLarge ? 'large' : 'small';
      return { ...item, stripePriceId: product.stripePrices[size] };
    }
    if (product.stripePriceId) {
      return { ...item, stripePriceId: product.stripePriceId };
    }
    return item;
  });
};

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const savedCart = localStorage.getItem('bellsGBlendsCart');
    if (savedCart) {
      try {
        const parsed = JSON.parse(savedCart);
        const refreshed = refreshCartPriceIds(parsed.items || []);
        setItems(refreshed);
      } catch (e) {
        console.error('Failed to parse cart from localStorage', e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('bellsGBlendsCart', JSON.stringify({ items }));
  }, [items]);

  const addItem = (product, quantity = 1) => {
    setItems(prevItems => {
      const existingIndex = prevItems.findIndex(item => item.id === product.id);
      if (existingIndex > -1) {
        const updated = [...prevItems];
        updated[existingIndex].quantity += quantity;
        return updated;
      }
      return [...prevItems, { ...product, quantity }];
    });
  };

  const removeItem = (productId) => {
    setItems(prevItems => prevItems.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }
    setItems(prevItems => {
      const updated = [...prevItems];
      const index = updated.findIndex(item => item.id === productId);
      if (index > -1) {
        updated[index].quantity = quantity;
      }
      return updated;
    });
  };

  const clearCart = () => {
    setItems([]);
  };

  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const shipping = subtotal >= 50 ? 0 : 5.99;
  const finalTotal = subtotal + shipping;

  return (
    <CartContext.Provider value={{
      items,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      subtotal,
      finalTotal,
      itemCount,
      shipping,
    }}>
      {children}
    </CartContext.Provider>
  );
};