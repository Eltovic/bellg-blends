import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { Package, Truck, CheckCircle, LogOut, RefreshCw, Archive, Clock, Search, BarChart3, TrendingUp, DollarSign, Users, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

const STATUS_OPTIONS = ['confirmed', 'preparing', 'shipped', 'delivered'];
const STATUS_COLORS = {
  confirmed: 'bg-blue-100 text-blue-700',
  preparing: 'bg-yellow-100 text-yellow-700',
  shipped: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
};

const AdminPage = () => {
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    checkAuth();
    fetchData();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { navigate('/admin/login'); return; }
    const { data: admin } = await supabase.from('admin_users').select('id').single();
    if (!admin) { await supabase.auth.signOut(); navigate('/admin/login'); }
  };

  const fetchData = async () => {
    setLoading(true);
    const [ordersRes, productsRes] = await Promise.all([
      supabase.from('orders').select('*').order('created_at', { ascending: false }),
      supabase.from('products').select('*').order('category, name'),
    ]);
    if (ordersRes.data) setOrders(ordersRes.data);
    if (productsRes.data) setProducts(productsRes.data);
    setLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/admin/login');
  };

  const updateOrderStatus = async (orderId, status) => {
    const { error } = await supabase.from('orders').update({ status }).eq('id', orderId);
    if (error) { toast.error('Failed to update status'); return; }
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
    toast.success(`Status updated to ${status}`);
  };

  const updateTracking = async (orderId, trackingNumber, customerEmail, customerName) => {
    const { error } = await supabase.from('orders').update({
      tracking_number: trackingNumber,
      status: 'shipped',
    }).eq('id', orderId);
    if (error) { toast.error('Failed to save tracking'); return; }

    setOrders(prev => prev.map(o =>
      o.id === orderId ? { ...o, tracking_number: trackingNumber, status: 'shipped' } : o
    ));

    if (customerEmail) {
      fetch('/api/send-tracking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, trackingNumber, customerEmail, customerName }),
      }).catch(() => {});
    }

    toast.success('Tracking saved & customer notified');
  };

  const updateStock = async (productId, field, value) => {
    const numValue = Math.max(0, parseInt(value) || 0);
    const { error } = await supabase.from('products').update({ [field]: numValue }).eq('id', productId);
    if (error) { toast.error('Failed to update stock'); return; }
    setProducts(prev => prev.map(p => p.id === productId ? { ...p, [field]: numValue } : p));
  };

  const filteredOrders = orders.filter(o =>
    !search || o.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
    o.customer_email?.toLowerCase().includes(search.toLowerCase()) ||
    o.stripe_session_id?.includes(search)
  );

  return (
    <>
      <Helmet><title>Admin Dashboard — Bell G Blends</title></Helmet>
      <div className="min-h-screen bg-background">
        {/* Top bar */}
        <div className="bg-primary text-primary-foreground px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🌿</span>
            <h1 className="text-lg font-bold font-serif">Bell G Blends Admin</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={fetchData} className="text-primary-foreground hover:bg-white/10">
              <RefreshCw className="w-4 h-4 mr-1" /> Refresh
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="text-primary-foreground hover:bg-white/10">
              <LogOut className="w-4 h-4 mr-1" /> Logout
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-border px-6">
          <div className="flex gap-1">
            {[
              { key: 'orders', label: 'Orders', icon: Package },
              { key: 'inventory', label: 'Inventory', icon: Archive },
              { key: 'analytics', label: 'Analytics', icon: BarChart3 },
              { key: 'customers', label: 'Customers', icon: Users },
            ].map(t => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  tab === t.key
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                <t.icon className="w-4 h-4" />
                {t.label}
                {t.key === 'orders' && <span className="bg-primary/10 text-primary text-xs px-2 py-0.5 rounded-full">{orders.length}</span>}
              </button>
            ))}
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-8">
          {loading ? (
            <div className="text-center py-20">
              <RefreshCw className="w-8 h-8 animate-spin text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">Loading...</p>
            </div>
          ) : tab === 'orders' ? (
            /* ── ORDERS TAB ──────────────────────────────── */
            <div>
              <div className="flex items-center gap-4 mb-6">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search by name, email, or session ID..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <p className="text-sm text-muted-foreground">{filteredOrders.length} orders</p>
              </div>

              {filteredOrders.length === 0 ? (
                <div className="text-center py-16 text-muted-foreground">
                  <Package className="w-12 h-12 mx-auto mb-3 opacity-40" />
                  <p>No orders yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredOrders.map(order => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      onStatusChange={updateOrderStatus}
                      onTrackingSubmit={updateTracking}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : tab === 'inventory' ? (
            /* ── INVENTORY TAB ────────────────────────────── */
            <div>
              <h2 className="text-xl font-bold font-serif text-primary mb-6">Stock Levels</h2>
              <div className="grid gap-4">
                {products.map(product => (
                  <div key={product.id} className="bg-card border border-border rounded-xl p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <span className="text-2xl">{product.emoji}</span>
                      <div className="min-w-0">
                        <p className="font-semibold text-primary truncate">{product.name}</p>
                        <p className="text-xs text-muted-foreground">{product.category}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {product.stock_small !== null && (
                        <StockInput
                          label="Small"
                          value={product.stock_small}
                          onChange={v => updateStock(product.id, 'stock_small', v)}
                        />
                      )}
                      {product.stock_large !== null && (
                        <StockInput
                          label="Large"
                          value={product.stock_large}
                          onChange={v => updateStock(product.id, 'stock_large', v)}
                        />
                      )}
                      {product.stock_fixed !== null && (
                        <StockInput
                          label="Stock"
                          value={product.stock_fixed}
                          onChange={v => updateStock(product.id, 'stock_fixed', v)}
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : tab === 'analytics' ? (
            /* ── ANALYTICS TAB ────────────────────────────── */
            <AnalyticsTab orders={orders} />
          ) : (
            /* ── CUSTOMERS TAB ────────────────────────────── */
            <CustomersTab />
          )}
        </div>
      </div>
    </>
  );
};

const StockInput = ({ label, value, onChange }) => {
  const [val, setVal] = useState(value);
  const [editing, setEditing] = useState(false);

  const handleSave = () => {
    onChange(val);
    setEditing(false);
  };

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-muted-foreground w-10">{label}:</span>
      {editing ? (
        <div className="flex items-center gap-1">
          <input
            type="number"
            min="0"
            value={val}
            onChange={e => setVal(e.target.value)}
            className="w-16 px-2 py-1 rounded-lg border border-primary text-sm text-center focus:outline-none"
            autoFocus
          />
          <button onClick={handleSave} className="text-xs text-primary font-semibold hover:underline">Save</button>
          <button onClick={() => { setVal(value); setEditing(false); }} className="text-xs text-muted-foreground hover:underline">Cancel</button>
        </div>
      ) : (
        <button
          onClick={() => setEditing(true)}
          className={`px-3 py-1 rounded-lg text-sm font-semibold cursor-pointer transition-colors ${
            value <= 0 ? 'bg-red-100 text-red-700' : value <= 5 ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'
          }`}
        >
          {value}
        </button>
      )}
    </div>
  );
};

const OrderCard = ({ order, onStatusChange, onTrackingSubmit }) => {
  const [trackingInput, setTrackingInput] = useState(order.tracking_number || '');
  const [showTracking, setShowTracking] = useState(false);

  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h3 className="font-semibold text-primary">{order.customer_name || 'Unknown'}</h3>
            <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-600'}`}>
              {order.status}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">{order.customer_email}</p>
          <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
            <Clock className="w-3 h-3" />
            {new Date(order.created_at).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}
          </div>
        </div>
        <div className="text-right">
          <p className="text-xl font-bold text-primary">${Number(order.amount_total).toFixed(2)}</p>
        </div>
      </div>

      {/* Line items */}
      {order.line_items && (
        <div className="bg-muted/30 rounded-lg p-3 mb-4">
          {order.line_items.map((item, i) => (
            <div key={i} className="flex justify-between text-sm py-0.5">
              <span className="text-muted-foreground">{item.name} x{item.quantity}</span>
              <span className="font-medium">${item.amount?.toFixed(2)}</span>
            </div>
          ))}
        </div>
      )}

      {/* Shipping address */}
      {order.shipping_address && (
        <p className="text-xs text-muted-foreground mb-4">
          Ship to: {order.shipping_address.line1}, {order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.postal_code}
        </p>
      )}

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
        <select
          value={order.status}
          onChange={e => onStatusChange(order.id, e.target.value)}
          className="px-3 py-1.5 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          {STATUS_OPTIONS.map(s => (
            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>

        {order.tracking_number ? (
          <div className="flex items-center gap-2 text-sm">
            <Truck className="w-4 h-4 text-accent" />
            <span className="font-mono font-medium">{order.tracking_number}</span>
          </div>
        ) : (
          <>
            {showTracking ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={trackingInput}
                  onChange={e => setTrackingInput(e.target.value)}
                  placeholder="Enter tracking #"
                  className="px-3 py-1.5 rounded-lg border border-border bg-background text-sm w-48 focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <Button
                  size="sm"
                  onClick={() => {
                    if (trackingInput.trim()) {
                      onTrackingSubmit(order.id, trackingInput.trim(), order.customer_email, order.customer_name);
                      setShowTracking(false);
                    }
                  }}
                >
                  Save & Notify
                </Button>
              </div>
            ) : (
              <Button variant="outline" size="sm" onClick={() => setShowTracking(true)}>
                <Truck className="w-3.5 h-3.5 mr-1" /> Add Tracking
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
};

const AnalyticsTab = ({ orders }) => {
  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.amount_total || 0), 0);
  const totalOrders = orders.length;
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  const uniqueEmails = new Set(orders.map(o => o.customer_email).filter(Boolean));

  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const revenueThisMonth = orders.filter(o => new Date(o.created_at) >= thirtyDaysAgo).reduce((s, o) => s + Number(o.amount_total || 0), 0);
  const revenueThisWeek = orders.filter(o => new Date(o.created_at) >= sevenDaysAgo).reduce((s, o) => s + Number(o.amount_total || 0), 0);

  const productCounts = {};
  orders.forEach(o => {
    o.line_items?.forEach(item => {
      const name = item.name?.replace(/\s*\(Small\)|\s*\(Large\)/, '') || 'Unknown';
      productCounts[name] = (productCounts[name] || 0) + (item.quantity || 1);
    });
  });
  const topProducts = Object.entries(productCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);

  const statusCounts = {};
  orders.forEach(o => { statusCounts[o.status] = (statusCounts[o.status] || 0) + 1; });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Revenue', value: `$${totalRevenue.toFixed(2)}`, icon: DollarSign, color: 'text-green-600 bg-green-50' },
          { label: 'Total Orders', value: totalOrders, icon: ShoppingBag, color: 'text-blue-600 bg-blue-50' },
          { label: 'Avg. Order Value', value: `$${avgOrderValue.toFixed(2)}`, icon: TrendingUp, color: 'text-purple-600 bg-purple-50' },
          { label: 'Unique Customers', value: uniqueEmails.size, icon: Users, color: 'text-amber-600 bg-amber-50' },
        ].map(stat => (
          <div key={stat.label} className="bg-card border border-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{stat.label}</span>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${stat.color}`}>
                <stat.icon className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-bold text-primary">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-xl p-6">
          <h3 className="font-bold font-serif text-primary mb-1">Revenue Snapshot</h3>
          <p className="text-xs text-muted-foreground mb-4">Recent performance</p>
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b border-border/50">
              <span className="text-sm text-muted-foreground">Last 7 days</span>
              <span className="font-bold text-primary">${revenueThisWeek.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-border/50">
              <span className="text-sm text-muted-foreground">Last 30 days</span>
              <span className="font-bold text-primary">${revenueThisMonth.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-sm text-muted-foreground">All time</span>
              <span className="font-bold text-primary">${totalRevenue.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <h3 className="font-bold font-serif text-primary mb-1">Top Products</h3>
          <p className="text-xs text-muted-foreground mb-4">By units sold</p>
          {topProducts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No sales data yet</p>
          ) : (
            <div className="space-y-3">
              {topProducts.map(([name, count], i) => (
                <div key={name} className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">{i + 1}</span>
                  <span className="flex-1 text-sm text-foreground truncate">{name}</span>
                  <span className="text-sm font-semibold text-primary">{count} sold</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <h3 className="font-bold font-serif text-primary mb-1">Order Status Breakdown</h3>
          <p className="text-xs text-muted-foreground mb-4">Current pipeline</p>
          <div className="space-y-2">
            {STATUS_OPTIONS.map(status => (
              <div key={status} className="flex items-center justify-between py-1.5">
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${STATUS_COLORS[status]}`}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </span>
                <span className="font-semibold text-primary">{statusCounts[status] || 0}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const CustomersTab = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from('customer_profiles').select('*').order('created_at', { ascending: false })
      .then(({ data }) => { setCustomers(data || []); setLoading(false); });
  }, []);

  if (loading) return <div className="text-center py-16"><Clock className="w-8 h-8 animate-spin text-muted-foreground mx-auto" /></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold font-serif text-primary">Customers</h2>
        <span className="text-sm text-muted-foreground">{customers.length} registered</span>
      </div>
      {customers.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Users className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p>No customer profiles yet</p>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Name</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Email</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Phone</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Location</th>
                <th className="text-center px-4 py-3 font-semibold text-muted-foreground">Newsletter</th>
                <th className="text-left px-4 py-3 font-semibold text-muted-foreground">Joined</th>
              </tr>
            </thead>
            <tbody>
              {customers.map(c => (
                <tr key={c.id} className="border-b border-border/50 hover:bg-muted/20">
                  <td className="px-4 py-3 font-medium text-primary">{[c.first_name, c.last_name].filter(Boolean).join(' ') || '—'}</td>
                  <td className="px-4 py-3 text-muted-foreground">{c.email}</td>
                  <td className="px-4 py-3 text-muted-foreground">{c.phone || '—'}</td>
                  <td className="px-4 py-3 text-muted-foreground">{[c.city, c.state].filter(Boolean).join(', ') || '—'}</td>
                  <td className="px-4 py-3 text-center">{c.newsletter_opt_in ? '✅' : '—'}</td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{new Date(c.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminPage;
