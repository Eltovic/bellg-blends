import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';
import ws from 'ws';
import httpProxyMiddleware from 'http-proxy-middleware';
const { createProxyMiddleware } = httpProxyMiddleware;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  realtime: { transport: ws },
});
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';
const PORT = process.env.PORT || 4000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const app = express();

// Baseline security headers — fixes a securityheaders.com D grade. No CSP-restricted
// resource is loaded here that isn't allowlisted below: GA4 (googletagmanager.com),
// Google Fonts, Unsplash product images, Supabase (REST + realtime websocket). Stripe
// Checkout is a server-created session.url the client top-level-navigates to, so it
// needs no script-src/connect-src entry.
app.use((req, res, next) => {
  res.setHeader('Strict-Transport-Security', 'max-age=15552000');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; " +
      "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com; " +
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
      "font-src 'self' https://fonts.gstatic.com; " +
      "img-src 'self' data: https://images.unsplash.com; " +
      "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://www.google-analytics.com https://region1.google-analytics.com https://www.googletagmanager.com; " +
      "frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
  );
  next();
});

app.use((req, res, next) => {
  if (IS_PRODUCTION && req.hostname === 'www.bellgblends.com') {
    return res.redirect(301, `https://bellgblends.com${req.originalUrl}`);
  }
  next();
});

app.use(cors({ origin: FRONTEND_URL }));

// Wellness blog: WordPress lives at blog.bellgblends.com (where the ATH content
// pipeline publishes directly) but is exposed to visitors at bellgblends.com/blog
// via this proxy, using WP's own "Site Address" pointed at /blog so canonical
// tags, sitemaps, and internal links all resolve under the main domain.
app.use('/blog', createProxyMiddleware({
  target: 'https://blog.bellgblends.com',
  changeOrigin: true,
  pathRewrite: { '^/blog': '' },
}));

const OWNER_EMAIL = process.env.OWNER_EMAIL || 'support@bellgblends.com';

async function sendBrevoEmail({ to, subject, htmlContent }) {
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'accept': 'application/json',
      'content-type': 'application/json',
      'api-key': process.env.BREVO_API_KEY,
    },
    body: JSON.stringify({
      sender: { name: 'Bell G Blends', email: 'noreply@bellgblends.com' },
      to: [{ email: to }],
      subject,
      htmlContent,
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    console.error(`Brevo email failed (${to}):`, res.status, err);
  }
}

async function handleOrderEmails(session, customerEmail, customerName, amount, shipping) {
  const lineItems = await stripe.checkout.sessions.listLineItems(session.id);
  const itemRows = lineItems.data.map(li =>
    `<tr>
      <td style="padding: 10px 0; border-bottom: 1px solid #E8E0D0; color: #2D5A27;">${li.description}</td>
      <td style="padding: 10px 0; border-bottom: 1px solid #E8E0D0; text-align: center; color: #2D5A27;">${li.quantity}</td>
      <td style="padding: 10px 0; border-bottom: 1px solid #E8E0D0; text-align: right; color: #2D5A27;">$${(li.amount_total / 100).toFixed(2)}</td>
    </tr>`
  ).join('');

  const shippingBlock = shipping?.address
    ? `<p style="color: #2D5A27; font-size: 14px; line-height: 1.6;">
        <strong>Ship to:</strong><br/>
        ${customerName}<br/>
        ${shipping.address.line1}${shipping.address.line2 ? '<br/>' + shipping.address.line2 : ''}<br/>
        ${shipping.address.city}, ${shipping.address.state} ${shipping.address.postal_code}
      </p>`
    : '';

  // 1. Branded confirmation email to customer
  if (customerEmail) {
    await sendBrevoEmail({
      to: customerEmail,
      subject: 'Your Bell G Blends Order is Confirmed! 🌿',
      htmlContent: `
        <div style="font-family: Georgia, serif; background-color: #F5F1E8; padding: 32px; color: #2D5A27;">
          <div style="max-width: 520px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; padding: 32px;">
            <div style="text-align: center; margin-bottom: 24px;">
              <img src="https://bellgblends.com/images/logo.png" alt="Bell G Blends" style="width: 120px; height: auto;" />
            </div>
            <h1 style="color: #2D5A27; margin-bottom: 4px; font-size: 24px;">Thank you, ${customerName}!</h1>
            <p style="color: #2D5A27; font-size: 16px; line-height: 1.6; margin-bottom: 24px;">
              Your order has been received and is being prepared with care.
            </p>
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px;">
              <thead>
                <tr style="border-bottom: 2px solid #2D5A27;">
                  <th style="text-align: left; padding: 8px 0; color: #2D5A27; font-size: 13px;">ITEM</th>
                  <th style="text-align: center; padding: 8px 0; color: #2D5A27; font-size: 13px;">QTY</th>
                  <th style="text-align: right; padding: 8px 0; color: #2D5A27; font-size: 13px;">TOTAL</th>
                </tr>
              </thead>
              <tbody>${itemRows}</tbody>
            </table>
            <div style="text-align: right; margin-bottom: 24px;">
              <p style="font-size: 20px; font-weight: bold; color: #2D5A27; margin: 0;">Total: $${amount}</p>
            </div>
            ${shippingBlock}
            <div style="background-color: #F5F1E8; border-radius: 8px; padding: 16px; margin: 24px 0;">
              <p style="color: #2D5A27; font-size: 14px; margin: 0;"><strong>What's next?</strong></p>
              <p style="color: #2D5A27; font-size: 14px; margin: 8px 0 0 0;">We'll send you a shipping confirmation with tracking info within 2-3 business days.</p>
            </div>
            <div style="text-align: center; margin-top: 24px;">
              <a href="https://bellgblends.com/order/${session.id}"
                 style="display: inline-block; padding: 12px 28px; background-color: #2D5A27; color: #F5F1E8; text-decoration: none; border-radius: 6px; font-weight: bold; margin-bottom: 12px;">
                Track Your Order
              </a>
              <br/>
              <a href="https://bellgblends.com/shop"
                 style="display: inline-block; padding: 12px 28px; background-color: #8A6914; color: #F5F1E8; text-decoration: none; border-radius: 6px; font-weight: bold; margin-top: 8px;">
                Continue Shopping
              </a>
            </div>
            <div style="text-align: center; margin-top: 24px; padding-top: 16px; border-top: 1px solid #E8E0D0;">
              <p style="color: #8A6914; font-size: 12px; margin: 0;">Questions? Reply to this email or contact us at support@bellgblends.com</p>
              <p style="color: #999; font-size: 11px; margin-top: 8px;">Bell G Blends — Sip. Soak. Slow Down.</p>
            </div>
          </div>
        </div>`,
    });
  }

  // 2. Order notification to owner
  await sendBrevoEmail({
    to: OWNER_EMAIL,
    subject: `New Order! $${amount} from ${customerName}`,
    htmlContent: `
      <div style="font-family: Arial, sans-serif; padding: 24px; max-width: 520px;">
        <h2 style="color: #2D5A27; margin-bottom: 16px;">New Order Received</h2>
        <p><strong>Customer:</strong> ${customerName} (${customerEmail || 'no email'})</p>
        <p><strong>Amount:</strong> $${amount}</p>
        <p><strong>Stripe Session:</strong> ${session.id}</p>
        ${shippingBlock}
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
          <thead>
            <tr style="border-bottom: 2px solid #ccc;">
              <th style="text-align: left; padding: 6px 0;">Item</th>
              <th style="text-align: center; padding: 6px 0;">Qty</th>
              <th style="text-align: right; padding: 6px 0;">Total</th>
            </tr>
          </thead>
          <tbody>${itemRows}</tbody>
        </table>
        <p style="margin-top: 16px;">
          <a href="https://dashboard.stripe.com/payments/${session.payment_intent}" style="color: #8A6914; font-weight: bold;">View in Stripe Dashboard →</a>
        </p>
      </div>`,
  });
}

async function saveOrderAndDecrementStock(session, customerEmail, customerName, amount, shipping) {
  const lineItems = await stripe.checkout.sessions.listLineItems(session.id);
  const items = lineItems.data.map(li => ({
    name: li.description,
    quantity: li.quantity,
    amount: li.amount_total / 100,
    price_id: li.price?.id,
  }));

  const { error: orderError } = await supabase.from('orders').upsert({
    stripe_session_id: session.id,
    stripe_payment_intent: session.payment_intent,
    customer_email: customerEmail,
    customer_name: customerName,
    amount_total: parseFloat(amount),
    status: 'confirmed',
    shipping_address: shipping?.address || null,
    line_items: items,
  }, { onConflict: 'stripe_session_id' });

  if (orderError) console.error('Failed to save order:', orderError.message);

  for (const li of lineItems.data) {
    const priceId = li.price?.id;
    if (!priceId || !/^price_[a-zA-Z0-9_]+$/.test(priceId)) continue;

    const { data: matches } = await supabase
      .from('products')
      .select('id, stripe_price_small, stripe_price_large, stripe_price_id, stock_small, stock_large, stock_fixed')
      .or(`stripe_price_small.eq.${priceId},stripe_price_large.eq.${priceId},stripe_price_id.eq.${priceId}`);

    if (!matches?.length) continue;
    const product = matches[0];
    let update = {};
    if (product.stripe_price_small === priceId && product.stock_small !== null) {
      update.stock_small = Math.max(0, product.stock_small - li.quantity);
    } else if (product.stripe_price_large === priceId && product.stock_large !== null) {
      update.stock_large = Math.max(0, product.stock_large - li.quantity);
    } else if (product.stripe_price_id === priceId && product.stock_fixed !== null) {
      update.stock_fixed = Math.max(0, product.stock_fixed - li.quantity);
    }

    if (Object.keys(update).length > 0) {
      const { error } = await supabase.from('products').update(update).eq('id', product.id);
      if (error) console.error(`Failed to decrement stock for ${product.id}:`, error.message);

      const LOW_STOCK_THRESHOLD = 5;
      const newStock = Object.values(update)[0];
      const sizeLabel = update.stock_small !== undefined ? 'Small' : update.stock_large !== undefined ? 'Large' : '';
      if (newStock <= LOW_STOCK_THRESHOLD && newStock >= 0) {
        sendBrevoEmail({
          to: OWNER_EMAIL,
          subject: `⚠️ Low Stock Alert: ${product.name} ${sizeLabel} (${newStock} left)`,
          htmlContent: `
            <div style="font-family: Arial, sans-serif; padding: 24px; max-width: 480px;">
              <h2 style="color: #B91C1C;">Low Stock Alert</h2>
              <p><strong>${product.name}</strong> ${sizeLabel ? `(${sizeLabel})` : ''} is down to <strong>${newStock} units</strong>.</p>
              <p>Log in to your <a href="https://bellgblends.com/admin" style="color: #8A6914; font-weight: bold;">admin dashboard</a> to restock.</p>
            </div>`,
        }).catch(err => console.error('Low stock email error:', err.message));
      }
    }
  }
}

// Stripe webhook needs the raw body, so it's registered before express.json()
app.post('/api/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  const signature = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const amount = (session.amount_total / 100).toFixed(2);
    const customerEmail = session.customer_details?.email;
    const customerName = session.customer_details?.name || 'Customer';
    const shipping = session.shipping_details;
    console.log(`Checkout completed: ${session.id} — ${customerEmail} — $${amount}`);

    handleOrderEmails(session, customerEmail, customerName, amount, shipping).catch(err =>
      console.error('Order email error:', err.message)
    );

    saveOrderAndDecrementStock(session, customerEmail, customerName, amount, shipping).catch(err =>
      console.error('Supabase order/stock error:', err.message)
    );
  }

  res.json({ received: true });
});

app.use(express.json());

app.post('/api/create-checkout-session', async (req, res) => {
  try {
    const { items, successUrl, cancelUrl } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'No items provided' });
    }

    for (const item of items) {
      if (!item.priceId && (typeof item.price !== 'number' || item.price <= 0 || item.price > 500)) {
        return res.status(400).json({ error: 'Invalid item price' });
      }
      if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 50) {
        return res.status(400).json({ error: 'Invalid item quantity' });
      }
    }

    const line_items = items.map((item) => {
      if (item.priceId) {
        return { price: item.priceId, quantity: item.quantity };
      }
      return {
        price_data: {
          currency: 'usd',
          product_data: { name: item.name },
          unit_amount: Math.round(item.price * 100),
        },
        quantity: item.quantity,
      };
    });

    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping_options = [];
    if (process.env.SHIPPING_RATE_FREE && process.env.SHIPPING_RATE_STANDARD) {
      if (subtotal >= 50) {
        shipping_options.push({ shipping_rate: process.env.SHIPPING_RATE_FREE });
      } else {
        shipping_options.push({ shipping_rate: process.env.SHIPPING_RATE_STANDARD });
      }
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items,
      ...(shipping_options.length > 0 && { shipping_options }),
      shipping_address_collection: { allowed_countries: ['US'] },
      automatic_tax: { enabled: true },
      success_url: successUrl || `${FRONTEND_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl || `${FRONTEND_URL}/cancel`,
    });

    res.json({ url: session.url, id: session.id });
  } catch (err) {
    console.error('Failed to create checkout session:', err);
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
});

app.post('/api/create-subscription-checkout', async (req, res) => {
  try {
    const { productName, unitPrice, quantity, customerEmail, successUrl, cancelUrl } = req.body;
    if (!productName || !unitPrice) {
      return res.status(400).json({ error: 'Missing product info' });
    }

    const discountedPrice = Math.round(unitPrice * 0.9 * 100);

    const sessionParams = {
      mode: 'subscription',
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: { name: `${productName} — Monthly Subscription` },
          unit_amount: discountedPrice,
          recurring: { interval: 'month' },
        },
        quantity: quantity || 1,
      }],
      shipping_address_collection: { allowed_countries: ['US'] },
      automatic_tax: { enabled: true },
      success_url: successUrl || `${FRONTEND_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl || `${FRONTEND_URL}/cancel`,
    };

    if (customerEmail && typeof customerEmail === 'string') {
      sessionParams.customer_email = customerEmail;
    }

    const session = await stripe.checkout.sessions.create(sessionParams);

    res.json({ url: session.url, id: session.id });
  } catch (err) {
    console.error('Failed to create subscription checkout:', err);
    res.status(500).json({ error: 'Failed to create subscription checkout' });
  }
});

app.post('/api/create-portal-session', async (req, res) => {
  try {
    const { customerEmail, returnUrl } = req.body;
    if (!customerEmail) {
      return res.status(400).json({ error: 'Customer email is required' });
    }

    const customers = await stripe.customers.list({ email: customerEmail, limit: 1 });
    if (!customers.data.length) {
      return res.status(404).json({ error: 'No subscription found for this email' });
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: customers.data[0].id,
      return_url: returnUrl || `${FRONTEND_URL}/account`,
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error('Failed to create portal session:', err);
    res.status(500).json({ error: 'Failed to create portal session' });
  }
});

app.post('/api/newsletter', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'A valid email is required' });
    }

    const response = await fetch('https://api.brevo.com/v3/contacts', {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'content-type': 'application/json',
        'api-key': process.env.BREVO_API_KEY,
      },
      body: JSON.stringify({
        email,
        listIds: [Number(process.env.BREVO_LIST_ID)],
        updateEnabled: true,
      }),
    });

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}));
      console.error('Brevo error:', response.status, errBody);
      return res.status(502).json({ error: 'Failed to subscribe' });
    }

    const emailResponse = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'content-type': 'application/json',
        'api-key': process.env.BREVO_API_KEY,
      },
      body: JSON.stringify({
        sender: { name: 'Bell G Blends', email: 'noreply@bellgblends.com' },
        to: [{ email }],
        subject: 'Welcome to Bell G Blends 🌿',
        htmlContent: `
          <div style="font-family: Georgia, serif; background-color: #F5F1E8; padding: 32px; color: #2D5A27;">
            <div style="max-width: 480px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; padding: 32px; text-align: center;">
              <img src="https://bellgblends.com/images/logo.png" alt="Bell G Blends" style="width: 160px; height: auto; margin-bottom: 16px;" />
              <h1 style="color: #2D5A27; margin-bottom: 8px;">Welcome to Bell G Blends</h1>
              <p style="color: #2D5A27; font-size: 16px; line-height: 1.6;">
                Thank you for joining our community! You'll be the first to hear about new herbal teas,
                bath soaks, gift kits, and seasonal wellness offers.
              </p>
              <a href="https://bellgblends.com/shop"
                 style="display: inline-block; margin-top: 16px; padding: 12px 28px; background-color: #8A6914; color: #F5F1E8; text-decoration: none; border-radius: 6px; font-weight: bold;">
                Explore Our Blends
              </a>
              <p style="color: #2D5A27; font-size: 13px; margin-top: 24px;">
                With gratitude,<br/>The Bell G Blends Team
              </p>
              <p style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #E8E0D0;">
                <a href="https://bellgblends.com/api/newsletter/unsubscribe?email=${encodeURIComponent(email)}"
                   style="color: #999; font-size: 11px; text-decoration: underline;">
                  Unsubscribe from this list
                </a>
              </p>
            </div>
          </div>
        `,
      }),
    });

    if (!emailResponse.ok) {
      const errBody = await emailResponse.json().catch(() => ({}));
      console.error('Brevo welcome email error:', emailResponse.status, errBody);
    }

    res.json({ success: true });
  } catch (err) {
    console.error('Failed to subscribe to newsletter:', err);
    res.status(500).json({ error: 'Failed to subscribe' });
  }
});

app.get('/api/newsletter/unsubscribe', async (req, res) => {
  try {
    const { email } = req.query;
    if (!email || typeof email !== 'string') {
      return res.status(400).send('Invalid request');
    }

    const response = await fetch(`https://api.brevo.com/v3/contacts/${encodeURIComponent(email)}`, {
      method: 'PUT',
      headers: {
        'accept': 'application/json',
        'content-type': 'application/json',
        'api-key': process.env.BREVO_API_KEY,
      },
      body: JSON.stringify({
        unlinkListIds: [Number(process.env.BREVO_LIST_ID)],
      }),
    });

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}));
      console.error('Brevo unsubscribe error:', response.status, errBody);
      return res.send(`
        <div style="font-family: Georgia, serif; background-color: #F5F1E8; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 32px;">
          <div style="max-width: 480px; background-color: #ffffff; border-radius: 12px; padding: 40px; text-align: center;">
            <img src="https://bellgblends.com/images/logo.png" alt="Bell G Blends" style="width: 120px; height: auto; margin-bottom: 16px;" />
            <h1 style="color: #2D5A27; margin-bottom: 8px;">Something went wrong</h1>
            <p style="color: #2D5A27; font-size: 16px; line-height: 1.6;">
              We couldn't process your unsubscribe request. Please contact us at support@bellgblends.com.
            </p>
            <a href="https://bellgblends.com" style="display: inline-block; margin-top: 20px; padding: 12px 28px; background-color: #2D5A27; color: #F5F1E8; text-decoration: none; border-radius: 6px; font-weight: bold;">Back to Bell G Blends</a>
          </div>
        </div>
      `);
    }

    res.send(`
      <div style="font-family: Georgia, serif; background-color: #F5F1E8; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 32px;">
        <div style="max-width: 480px; background-color: #ffffff; border-radius: 12px; padding: 40px; text-align: center;">
          <img src="https://bellgblends.com/images/logo.png" alt="Bell G Blends" style="width: 120px; height: auto; margin-bottom: 16px;" />
          <h1 style="color: #2D5A27; margin-bottom: 8px;">You've been unsubscribed</h1>
          <p style="color: #2D5A27; font-size: 16px; line-height: 1.6;">
            We're sorry to see you go. You won't receive any more emails from us.
          </p>
          <a href="https://bellgblends.com"
             style="display: inline-block; margin-top: 20px; padding: 12px 28px; background-color: #2D5A27; color: #F5F1E8; text-decoration: none; border-radius: 6px; font-weight: bold;">
            Back to Bell G Blends
          </a>
        </div>
      </div>
    `);
  } catch (err) {
    console.error('Unsubscribe error:', err);
    res.status(500).send('Something went wrong. Please contact support@bellgblends.com.');
  }
});

app.get('/api/session/:id', async (req, res) => {
  try {
    const session = await stripe.checkout.sessions.retrieve(req.params.id, {
      expand: ['line_items'],
    });

    res.json({
      status: session.payment_status,
      customerEmail: session.customer_details?.email,
      amountTotal: session.amount_total / 100,
      lineItems: session.line_items?.data.map((li) => ({
        name: li.description,
        quantity: li.quantity,
        amount: li.amount_total / 100,
      })),
    });
  } catch (err) {
    console.error('Failed to retrieve session:', err);
    res.status(500).json({ error: 'Failed to retrieve session' });
  }
});

app.get('/api/order/:sessionId', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('stripe_session_id', req.params.sessionId)
      .single();

    if (error || !data) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json({
      orderId: data.id,
      status: data.status,
      customerName: data.customer_name,
      customerEmail: data.customer_email,
      amountTotal: data.amount_total,
      trackingNumber: data.tracking_number,
      shippingAddress: data.shipping_address,
      lineItems: data.line_items,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    });
  } catch (err) {
    console.error('Failed to retrieve order:', err);
    res.status(500).json({ error: 'Failed to retrieve order' });
  }
});

app.get('/api/stock', async (_req, res) => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('id, stock_small, stock_large, stock_fixed, is_active');

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch stock' });
    }

    const stock = {};
    for (const p of data) {
      stock[p.id] = {
        small: p.stock_small,
        large: p.stock_large,
        fixed: p.stock_fixed,
        active: p.is_active,
      };
    }
    res.json(stock);
  } catch (err) {
    console.error('Failed to fetch stock:', err);
    res.status(500).json({ error: 'Failed to fetch stock' });
  }
});

app.post('/api/send-tracking', async (req, res) => {
  try {
    const { trackingNumber, customerEmail, customerName } = req.body;
    if (!trackingNumber || !customerEmail) {
      return res.status(400).json({ error: 'Missing tracking number or email' });
    }

    await sendBrevoEmail({
      to: customerEmail,
      subject: 'Your Bell G Blends Order Has Shipped! 📦',
      htmlContent: `
        <div style="font-family: Georgia, serif; background-color: #F5F1E8; padding: 32px; color: #2D5A27;">
          <div style="max-width: 520px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; padding: 32px;">
            <div style="text-align: center; margin-bottom: 24px;">
              <img src="https://bellgblends.com/images/logo.png" alt="Bell G Blends" style="width: 120px; height: auto;" />
            </div>
            <h1 style="color: #2D5A27; margin-bottom: 8px; font-size: 24px;">Your order is on its way!</h1>
            <p style="color: #2D5A27; font-size: 16px; line-height: 1.6;">
              Hey ${customerName || 'there'}, great news — your Bell G Blends order has shipped!
            </p>
            <div style="background-color: #F5F1E8; border-radius: 8px; padding: 16px; margin: 24px 0; text-align: center;">
              <p style="color: #2D5A27; font-size: 13px; margin: 0 0 4px 0; font-weight: bold;">TRACKING NUMBER</p>
              <p style="color: #2D5A27; font-size: 20px; font-family: monospace; margin: 0; font-weight: bold;">${trackingNumber}</p>
            </div>
            <div style="text-align: center; margin-top: 24px;">
              <a href="https://tools.usps.com/go/TrackConfirmAction?tLabels=${trackingNumber}"
                 style="display: inline-block; padding: 12px 28px; background-color: #2D5A27; color: #F5F1E8; text-decoration: none; border-radius: 6px; font-weight: bold;">
                Track Your Package
              </a>
            </div>
            <div style="text-align: center; margin-top: 24px; padding-top: 16px; border-top: 1px solid #E8E0D0;">
              <p style="color: #8A6914; font-size: 12px; margin: 0;">Questions? Contact us at support@bellgblends.com</p>
              <p style="color: #999; font-size: 11px; margin-top: 8px;">Bell G Blends — Sip. Soak. Slow Down.</p>
            </div>
          </div>
        </div>`,
    });

    res.json({ success: true });
  } catch (err) {
    console.error('Failed to send tracking email:', err);
    res.status(500).json({ error: 'Failed to send tracking email' });
  }
});

if (IS_PRODUCTION) {
  const clientDist = path.join(__dirname, '../dist');
  app.use('/assets', express.static(path.join(clientDist, 'assets'), {
    maxAge: '1y',
    immutable: true,
  }));
  app.use(express.static(clientDist, {
    maxAge: 0,
    etag: false,
    lastModified: false,
    setHeaders(res, filePath) {
      if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
      }
    },
  }));
  app.get('*', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.removeHeader('ETag');
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Bell G Blends API server running on port ${PORT}`);
});
