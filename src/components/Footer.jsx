
import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Mail, MapPin, Phone } from 'lucide-react';
import NewsletterSignup from './NewsletterSignup';

const Footer = () => {
  return (
    <footer className="bg-primary text-primary-foreground border-t border-primary/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          <div className="space-y-6">
            <div className="flex items-center space-x-3">
              <div className="bg-background rounded-full p-1">
                <img src="/images/logo.png" alt="Bell G Blends" className="w-10 h-10 rounded-full object-cover" />
              </div>
              <p className="text-xl font-bold font-serif text-background m-0">Bell G Blends</p>
            </div>
            <p className="text-sm leading-relaxed text-primary-foreground/90">
              Sip. Soak. Slow Down. Premium handcrafted herbal teas and bath blends crafted for real wellness outcomes.
            </p>
            <div className="flex space-x-4">
              <a href="https://instagram.com/bellgblends" target="_blank" rel="noopener noreferrer" className="text-accent hover:text-background transition-colors" aria-label="Instagram">
                <Instagram className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div>
            <p className="font-semibold mb-6 text-accent tracking-wide uppercase text-sm">Quick Links</p>
            <ul className="space-y-3 text-sm text-primary-foreground/90">
              <li><Link to="/shop" className="hover:text-accent transition-colors">Shop Blends</Link></li>
              <li><Link to="/about" className="hover:text-accent transition-colors">Our Philosophy</Link></li>
              <li><a href="/blog" className="hover:text-accent transition-colors">Wellness Blog</a></li>
              <li><Link to="/contact" className="hover:text-accent transition-colors">Contact Us</Link></li>
              <li><Link to="/faq" className="hover:text-accent transition-colors">FAQ</Link></li>
            </ul>
          </div>

          <div>
            <p className="font-semibold mb-6 text-accent tracking-wide uppercase text-sm">Contact Us</p>
            <ul className="space-y-4 text-sm text-primary-foreground/90">
              <li className="flex items-start space-x-3">
                <MapPin className="w-4 h-4 mt-0.5 text-accent flex-shrink-0" />
                <span>12641 Antioch Rd Suite #1067<br/>Overland Park, KS 66213</span>
              </li>
              <li className="flex items-center space-x-3">
                <Phone className="w-4 h-4 text-accent flex-shrink-0" />
                <a href="tel:9132028188" className="hover:text-accent transition-colors">913-202-8188</a>
              </li>
              <li className="flex items-center space-x-3">
                <Mail className="w-4 h-4 text-accent flex-shrink-0" />
                <a href="mailto:support@bellgblends.com" className="hover:text-accent transition-colors">support@bellgblends.com</a>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-semibold mb-6 text-accent tracking-wide uppercase text-sm">Join Our Community</p>
            <p className="text-sm text-primary-foreground/90 mb-4">
              Subscribe for wellness tips and early access to new blends.
            </p>
            <NewsletterSignup />
          </div>
        </div>

        <div className="border-t border-primary-foreground/20 pt-8">
          <p className="text-xs text-primary-foreground/70 mb-4 max-w-3xl">
            These statements have not been evaluated by the Food and Drug Administration. This product is not intended to diagnose, treat, cure, or prevent any disease. Consult your healthcare provider before use if you are pregnant, nursing, or taking medications.
          </p>
          <div className="flex flex-col md:flex-row justify-between items-center text-xs text-primary-foreground/70">
            <p>&copy; {new Date().getFullYear()} Bell G Blends. All rights reserved.</p>
            <div className="flex space-x-4 mt-4 md:mt-0">
              <Link to="/privacy" className="hover:text-accent transition-colors">Privacy Policy</Link>
              <Link to="/terms" className="hover:text-accent transition-colors">Terms of Service</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
