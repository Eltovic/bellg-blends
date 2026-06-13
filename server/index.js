import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';
const PORT = process.env.PORT || 4000;

const app = express();
app.use(cors({ origin: FRONTEND_URL }));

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
    console.log(`Checkout completed: ${session.id} — ${session.customer_details?.email} — $${(session.amount_total / 100).toFixed(2)}`);
    // TODO: send confirmation email / persist order once a database is added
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

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items,
      shipping_address_collection: { allowed_countries: ['US'] },
      success_url: successUrl || `${FRONTEND_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl || `${FRONTEND_URL}/cancel`,
    });

    res.json({ url: session.url, id: session.id });
  } catch (err) {
    console.error('Failed to create checkout session:', err);
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
});

app.post('/api/newsletter', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== 'string') {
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
        sender: { name: 'Bell G Blends', email: 'noreply@eastwaresolutions.com' },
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

app.listen(PORT, () => {
  console.log(`Bell G Blends API server running on port ${PORT}`);
});
