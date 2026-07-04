#!/usr/bin/env node
// Creates all Bell G Blends products + prices in Stripe LIVE mode.
// Usage:
//   STRIPE_SECRET_KEY=sk_live_... node server/scripts/create-live-products.js
//
// Outputs a new stripe-product-map-live.json with the live IDs,
// then patches src/data/products.js and server/scripts/stripe-product-map.json.

import Stripe from 'stripe';
import { writeFileSync, readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const key = process.env.STRIPE_SECRET_KEY;
if (!key || !key.startsWith('sk_live_')) {
  console.error('Set STRIPE_SECRET_KEY to your live secret key (sk_live_...)');
  process.exit(1);
}

const stripe = new Stripe(key);

const catalog = [
  // Signature Blends (small + large)
  { id: 'sb-clear-it-out', name: 'Clear It Out', prices: { small: 900, large: 1600 } },
  { id: 'sb-cooling-bloom', name: 'Cooling Bloom', prices: { small: 900, large: 1600 } },
  { id: 'sb-slim-balance', name: 'Slim Balance', prices: { small: 900, large: 1600 } },
  // Bath & Soak Blends (small + large)
  { id: 'bs-moonlit-bloom', name: 'Moonlit Bloom', prices: { small: 900, large: 1700 } },
  { id: 'bs-melt-mode', name: 'Melt Mode Mineral', prices: { small: 900, large: 1700 } },
  { id: 'bs-velvet-petal', name: 'Velvet Petal', prices: { small: 900, large: 1700 } },
  // Kits (single price)
  { id: 'kit-tea-lover', name: "Tea Lover's Kit", price: 2500 },
  { id: 'kit-bath-ritual', name: 'Mini Renewal Kit', price: 3400 },
  { id: 'kit-ritual-reset', name: 'Sip & Soak Gift Set', price: 2900 },
  // Bundle Deals (single price)
  { id: 'bundle-sampler', name: 'Tea & Soak Sampler Bundle', price: 1600 },
  { id: 'bundle-two-large', name: 'Any 2 Large Signature Blends', price: 3000 },
  { id: 'bundle-all-kits', name: 'All 3 Kits Bundle', price: 4900 },
];

// Also create two shipping rates
const shippingRates = [
  { name: 'Standard Shipping', amount: 599, description: 'Delivery in 5-7 business days' },
  { name: 'Free Shipping', amount: 0, description: 'Free shipping on orders $50+' },
];

async function main() {
  const map = {};

  console.log('Creating products in Stripe live mode...\n');

  for (const item of catalog) {
    const product = await stripe.products.create({ name: item.name });
    console.log(`✓ ${item.name} → ${product.id}`);

    if (item.prices) {
      const small = await stripe.prices.create({
        product: product.id,
        currency: 'usd',
        unit_amount: item.prices.small,
      });
      const large = await stripe.prices.create({
        product: product.id,
        currency: 'usd',
        unit_amount: item.prices.large,
      });
      map[item.id] = { product: product.id, small: small.id, large: large.id };
      console.log(`  small: ${small.id}  large: ${large.id}`);
    } else {
      const price = await stripe.prices.create({
        product: product.id,
        currency: 'usd',
        unit_amount: item.price,
      });
      map[item.id] = { product: product.id, price: price.id };
      console.log(`  price: ${price.id}`);
    }
  }

  console.log('\nCreating shipping rates...\n');
  const shippingMap = {};
  for (const sr of shippingRates) {
    const rate = await stripe.shippingRates.create({
      display_name: sr.name,
      fixed_amount: { amount: sr.amount, currency: 'usd' },
      type: 'fixed_amount',
      metadata: { description: sr.description },
    });
    shippingMap[sr.name] = rate.id;
    console.log(`✓ ${sr.name} → ${rate.id}`);
  }

  map._shipping = shippingMap;
  map._end = null;

  // Write the live map
  const mapPath = path.join(__dirname, 'stripe-product-map-live.json');
  writeFileSync(mapPath, JSON.stringify(map, null, 2) + '\n');
  console.log(`\nLive product map written to: ${mapPath}`);

  // Patch products.js with new price IDs
  const productsPath = path.join(__dirname, '../../src/data/products.js');
  let productsJs = readFileSync(productsPath, 'utf-8');

  // Load the old test map to find-and-replace IDs
  const testMapPath = path.join(__dirname, 'stripe-product-map.json');
  const testMap = JSON.parse(readFileSync(testMapPath, 'utf-8'));

  for (const [id, liveEntry] of Object.entries(map)) {
    if (id.startsWith('_')) continue;
    const testEntry = testMap[id];
    if (!testEntry) continue;

    if (liveEntry.small) {
      productsJs = productsJs.replace(testEntry.small, liveEntry.small);
      productsJs = productsJs.replace(testEntry.large, liveEntry.large);
    } else {
      productsJs = productsJs.replace(testEntry.price, liveEntry.price);
    }
  }

  writeFileSync(productsPath, productsJs);
  console.log('Updated src/data/products.js with live price IDs');

  // Overwrite the product map
  writeFileSync(testMapPath, JSON.stringify(map, null, 2) + '\n');
  console.log('Updated stripe-product-map.json with live IDs');

  console.log('\n✅ All done! Shipping rate IDs:');
  console.log(`  Standard ($5.99): ${shippingMap['Standard Shipping']}`);
  console.log(`  Free ($0.00):     ${shippingMap['Free Shipping']}`);
  console.log('\nAdd these to your .env as:');
  console.log(`  SHIPPING_RATE_STANDARD=${shippingMap['Standard Shipping']}`);
  console.log(`  SHIPPING_RATE_FREE=${shippingMap['Free Shipping']}`);
}

main().catch(err => {
  console.error('Failed:', err.message);
  process.exit(1);
});
