
import React from 'react';
import { Route, Routes, BrowserRouter as Router } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import ScrollToTop from './components/ScrollToTop';
import { CartProvider } from './contexts/CartContext';
import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import ProductDetailPage from './pages/ProductDetailPage';
import AboutPage from './pages/AboutPage';
import FAQPage from './pages/FAQPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import SuccessPage from './pages/SuccessPage';
import CancelPage from './pages/CancelPage';
import PrivacyPage from './pages/PrivacyPage';
import TermsPage from './pages/TermsPage';
import OrderStatusPage from './pages/OrderStatusPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminPage from './pages/AdminPage';
import LoginPage from './pages/LoginPage';
import AccountPage from './pages/AccountPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import Header from './components/Header';
import Footer from './components/Footer';

function App() {
  return (
    <Router>
      <CartProvider>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/faq" element={<FAQPage />} />
          <Route path="/contact" element={
            <div className="min-h-screen flex flex-col bg-background">
              <Header />
              <main className="flex-1 flex flex-col items-center justify-center p-8 text-center max-w-2xl mx-auto">
                <h1 className="text-4xl font-serif font-bold text-primary mb-6">Contact Us</h1>
                <p className="text-lg text-muted-foreground mb-8">We would love to hear from you. Please reach out with any questions about our blends or products.</p>
                <div className="bg-card p-8 rounded-2xl border shadow-sm w-full space-y-4">
                  <p><strong>Email:</strong> support@bellgblends.com</p>
                  <p><strong>Phone:</strong> 913-202-8188</p>
                  <p><strong>Address:</strong> 12641 Antioch Rd Suite #1067<br/>Overland Park, KS 66213</p>
                </div>
              </main>
              <Footer />
            </div>
          } />
          <Route path="/order/:sessionId" element={<OrderStatusPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/success" element={<SuccessPage />} />
          <Route path="/cancel" element={<CancelPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="*" element={
            <div className="min-h-screen flex flex-col bg-background">
              <Header />
              <main className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <h1 className="text-4xl font-serif font-bold text-primary mb-4">404 - Page Not Found</h1>
                  <p className="text-muted-foreground mb-8">The blend you're looking for doesn't exist.</p>
                  <a href="/" className="text-accent font-semibold hover:underline">Return Home</a>
                </div>
              </main>
              <Footer />
            </div>
          } />
        </Routes>
        <Toaster />
      </CartProvider>
    </Router>
  );
}

export default App;
