import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Link, useNavigate } from 'react-router-dom';
import { Package, LogOut, Clock, Truck, CheckCircle, User, ChevronRight, Save, Mail, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

const STATUS_ICONS = { confirmed: CheckCircle, preparing: Package, shipped: Truck, delivered: CheckCircle };
const STATUS_COLORS = {
  confirmed: 'text-blue-600 bg-blue-50',
  preparing: 'text-yellow-600 bg-yellow-50',
  shipped: 'text-purple-600 bg-purple-50',
  delivered: 'text-green-600 bg-green-50',
};

const AccountPage = () => {
  const [tab, setTab] = useState('orders');
  const [session, setSession] = useState(null);
  const [orders, setOrders] = useState([]);
  const [profile, setProfile] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [portalLoading, setPortalLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      if (!s) { navigate('/login'); return; }
      setSession(s);
      fetchData(s.user);
    });
  }, []);

  const fetchData = async (user) => {
    const [ordersRes, profileRes] = await Promise.all([
      supabase.from('orders').select('*').eq('customer_email', user.email).order('created_at', { ascending: false }),
      supabase.from('customer_profiles').select('*').eq('id', user.id).single(),
    ]);
    setOrders(ordersRes.data || []);
    setProfile(profileRes.data || { id: user.id, email: user.email });
    setLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    const { error } = await supabase.from('customer_profiles').upsert({
      ...profile,
      id: session.user.id,
      email: session.user.email,
    }, { onConflict: 'id' });
    setSaving(false);
    if (error) { toast.error('Failed to save profile'); return; }
    toast.success('Profile saved!');
  };

  const handleManageSubscription = async () => {
    setPortalLoading(true);
    try {
      const response = await fetch('/api/create-portal-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerEmail: session.user.email,
          returnUrl: window.location.href,
        }),
      });
      const data = await response.json();
      if (data.url) window.location.href = data.url;
      else toast.error(data.error || 'No active subscription found');
    } catch {
      toast.error('Something went wrong');
    }
    setPortalLoading(false);
  };

  const updateField = (field, value) => setProfile(prev => ({ ...prev, [field]: value }));

  const customerId = session?.user?.id?.slice(0, 8).toUpperCase();

  return (
    <>
      <Helmet><title>My Account — Bell G Blends</title></Helmet>
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 py-12">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold font-serif text-primary">
                  {profile.first_name ? `Hey, ${profile.first_name}!` : 'My Account'}
                </h1>
                <p className="text-muted-foreground text-sm mt-1">{session?.user?.email}</p>
              </div>
              <Button variant="outline" size="sm" onClick={handleLogout} className="rounded-full">
                <LogOut className="w-4 h-4 mr-1" /> Sign Out
              </Button>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 border-b border-border mb-8">
              {[
                { key: 'orders', label: 'Orders', icon: Package },
                { key: 'profile', label: 'Profile', icon: User },
              ].map(t => (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                    tab === t.key ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <t.icon className="w-4 h-4" />
                  {t.label}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="text-center py-16">
                <Clock className="w-8 h-8 animate-spin text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">Loading...</p>
              </div>
            ) : tab === 'orders' ? (
              /* ── ORDERS TAB ──────────────── */
              orders.length === 0 ? (
                <div className="text-center py-16 bg-card border border-border rounded-2xl">
                  <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-40" />
                  <h3 className="text-lg font-semibold text-primary mb-2">No orders yet</h3>
                  <p className="text-muted-foreground mb-6">Start your wellness journey with our handcrafted blends.</p>
                  <Link to="/shop"><Button className="rounded-full">Shop the Collection</Button></Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map(order => {
                    const StatusIcon = STATUS_ICONS[order.status] || Package;
                    return (
                      <Link
                        key={order.id}
                        to={`/order/${order.stripe_session_id}`}
                        className="block bg-card border border-border rounded-xl p-5 hover:shadow-md transition-shadow group"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_COLORS[order.status] || 'bg-gray-50 text-gray-600'}`}>
                              <StatusIcon className="w-3.5 h-3.5" />
                              {order.status?.charAt(0).toUpperCase() + order.status?.slice(1)}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-lg font-bold text-primary">${Number(order.amount_total).toFixed(2)}</span>
                            <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
                          </div>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {order.line_items?.map(item => item.name).join(', ') || 'Order details'}
                        </div>
                        {order.tracking_number && (
                          <div className="flex items-center gap-1.5 mt-2 text-xs text-accent font-medium">
                            <Truck className="w-3.5 h-3.5" />
                            Tracking: {order.tracking_number}
                          </div>
                        )}
                      </Link>
                    );
                  })}
                </div>
              )
            ) : (
              /* ── PROFILE TAB ──────────────── */
              <div className="space-y-6">
                <div className="bg-card border border-border rounded-2xl p-6">
                  <h2 className="text-lg font-bold font-serif text-primary mb-5 flex items-center gap-2">
                    <User className="w-5 h-5 text-accent" />
                    Personal Details
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <ProfileField label="First Name" value={profile.first_name} onChange={v => updateField('first_name', v)} />
                    <ProfileField label="Last Name" value={profile.last_name} onChange={v => updateField('last_name', v)} />
                    <ProfileField label="Phone" value={profile.phone} onChange={v => updateField('phone', v)} type="tel" />
                    <ProfileField label="Birthday" value={profile.birthday} onChange={v => updateField('birthday', v)} type="date" />
                  </div>
                </div>

                <div className="bg-card border border-border rounded-2xl p-6">
                  <h2 className="text-lg font-bold font-serif text-primary mb-5">Shipping Address</h2>
                  <div className="grid grid-cols-1 gap-4">
                    <ProfileField label="Address Line 1" value={profile.address_line1} onChange={v => updateField('address_line1', v)} />
                    <ProfileField label="Address Line 2" value={profile.address_line2} onChange={v => updateField('address_line2', v)} placeholder="Apt, Suite, etc. (optional)" />
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <ProfileField label="City" value={profile.city} onChange={v => updateField('city', v)} />
                      <ProfileField label="State" value={profile.state} onChange={v => updateField('state', v)} />
                      <ProfileField label="ZIP" value={profile.zip} onChange={v => updateField('zip', v)} />
                    </div>
                  </div>
                </div>

                <div className="bg-card border border-border rounded-2xl p-6">
                  <h2 className="text-lg font-bold font-serif text-primary mb-4 flex items-center gap-2">
                    <Mail className="w-5 h-5 text-accent" />
                    Preferences
                  </h2>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={profile.newsletter_opt_in ?? true}
                      onChange={(e) => updateField('newsletter_opt_in', e.target.checked)}
                      className="w-5 h-5 rounded border-border text-primary focus:ring-primary/20"
                    />
                    <div>
                      <p className="text-sm font-medium text-foreground">Subscribe to newsletter</p>
                      <p className="text-xs text-muted-foreground">Get wellness tips, new blends, and exclusive offers</p>
                    </div>
                  </label>
                </div>

                <div className="bg-card border border-border rounded-2xl p-6">
                  <h2 className="text-lg font-bold font-serif text-primary mb-4 flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-accent" />
                    Subscriptions
                  </h2>
                  <p className="text-sm text-muted-foreground mb-4">
                    Manage your monthly subscriptions, update payment methods, or cancel anytime.
                  </p>
                  <Button
                    variant="outline"
                    onClick={handleManageSubscription}
                    disabled={portalLoading}
                    className="rounded-full"
                  >
                    <CreditCard className="w-4 h-4 mr-2" />
                    {portalLoading ? 'Loading...' : 'Manage Subscriptions'}
                  </Button>
                </div>

                <Button onClick={handleSaveProfile} disabled={saving} className="w-full h-12 rounded-xl text-base">
                  <Save className="w-4 h-4 mr-2" />
                  {saving ? 'Saving...' : 'Save Profile'}
                </Button>
              </div>
            )}
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
};

const ProfileField = ({ label, value, onChange, type = 'text', placeholder }) => (
  <div>
    <label className="text-sm font-medium text-foreground block mb-1.5">{label}</label>
    <input
      type={type}
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
    />
  </div>
);

export default AccountPage;
