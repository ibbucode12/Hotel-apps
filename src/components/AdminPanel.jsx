import React, { useContext, useState, useMemo } from 'react';
import { RestaurantContext } from '../context/RestaurantContext';
import { Plus, Edit2, Trash2, LayoutDashboard, BarChart3, Database, Save, RotateCcw, Image, ShoppingBag, IndianRupee, PieChart } from 'lucide-react';

const PRESET_IMAGES = [
  { name: 'Idly', url: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=600&q=80' },
  { name: 'Puttu', url: 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?auto=format&fit=crop&w=600&q=80' },
  { name: 'Poori', url: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80' },
  { name: 'Samosa/Vada', url: 'https://images.unsplash.com/photo-1601050690597-df056fb4ce78?auto=format&fit=crop&w=600&q=80' },
  { name: 'Snacks', url: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=600&q=80' },
  { name: 'Biriyani', url: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=600&q=80' },
  { name: 'Coffee', url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80' },
  { name: 'Tea', url: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80' },
];

const AdminPanel = () => {
  const { menu, salesHistory, addMenuItem, updateMenuItem, deleteMenuItem, resetMenu } = useContext(RestaurantContext);
  
  const [adminTab, setAdminTab] = useState('menu'); // 'menu' or 'sales'
  
  // Sales filters
  const [selectedMonth, setSelectedMonth] = useState('2026-05');
  
  // CRUD states
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    description: '',
    category: 'Breakfast',
    image: PRESET_IMAGES[0].url
  });

  // Calculate unique months available in sales history
  const availableMonths = useMemo(() => {
    const months = salesHistory.map(order => order.month);
    return [...new Set(months)].sort().reverse();
  }, [salesHistory]);

  // Compute sales stats for selected month
  const monthlyStats = useMemo(() => {
    const orders = salesHistory.filter(order => order.month === selectedMonth);
    const revenue = orders.reduce((sum, order) => sum + order.total, 0);
    const count = orders.length;
    const aov = count > 0 ? revenue / count : 0;
    return { revenue, count, aov, orders };
  }, [salesHistory, selectedMonth]);

  // Aggregate popular items for chosen month
  const popularItems = useMemo(() => {
    const counts = {};
    const orders = salesHistory.filter(order => order.month === selectedMonth);
    
    orders.forEach(order => {
      order.items.forEach(item => {
        counts[item.name] = (counts[item.name] || 0) + item.quantity;
      });
    });

    return Object.entries(counts)
      .map(([name, qty]) => ({ name, qty }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5); // top 5 popular items
  }, [salesHistory, selectedMonth]);

  // Aggregate monthly revenues for the smooth trend chart
  const historicalTrend = useMemo(() => {
    const monthlyRevenues = {};
    // Ensure all seed months are tracked
    ['2026-02', '2026-03', '2026-04', '2026-05'].forEach(m => {
      monthlyRevenues[m] = 0;
    });

    salesHistory.forEach(order => {
      if (monthlyRevenues[order.month] !== undefined) {
        monthlyRevenues[order.month] += order.total;
      } else {
        monthlyRevenues[order.month] = order.total;
      }
    });

    return Object.entries(monthlyRevenues)
      .map(([month, rev]) => ({ month, rev }))
      .sort((a, b) => a.month.localeCompare(b.month));
  }, [salesHistory]);

  // Handle Form changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const selectPresetImage = (url) => {
    setFormData(prev => ({ ...prev, image: url }));
  };

  // Submit CRUD Action
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price || !formData.image) return;

    const parsedItem = {
      name: formData.name,
      price: parseFloat(formData.price),
      description: formData.description,
      category: formData.category,
      image: formData.image
    };

    if (editingItem) {
      updateMenuItem({ ...parsedItem, id: editingItem.id });
      setEditingItem(null);
    } else {
      addMenuItem(parsedItem);
    }

    // Reset Form
    setFormData({
      name: '',
      price: '',
      description: '',
      category: 'Breakfast',
      image: PRESET_IMAGES[0].url
    });
  };

  const handleEditClick = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      price: item.price,
      description: item.description || '',
      category: item.category,
      image: item.image
    });
  };

  const handleCancelEdit = () => {
    setEditingItem(null);
    setFormData({
      name: '',
      price: '',
      description: '',
      category: 'Breakfast',
      image: PRESET_IMAGES[0].url
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', width: '100%', zIndex: 1 }}>
      
      {/* Sub tabs nav */}
      <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '12px', gap: '24px' }}>
        <button
          onClick={() => setAdminTab('menu')}
          style={{
            background: 'transparent',
            border: 'none',
            color: adminTab === 'menu' ? 'hsl(var(--primary))' : 'hsl(var(--text-secondary))',
            fontSize: '1.1rem',
            fontWeight: '700',
            fontFamily: 'var(--font-heading)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer',
            paddingBottom: '8px',
            borderBottom: adminTab === 'menu' ? '2px solid hsl(var(--primary))' : '2px solid transparent',
            transition: 'var(--transition-smooth)'
          }}
        >
          <Database size={18} />
          Manage Menu
        </button>
        
        <button
          onClick={() => setAdminTab('sales')}
          style={{
            background: 'transparent',
            border: 'none',
            color: adminTab === 'sales' ? 'hsl(var(--primary))' : 'hsl(var(--text-secondary))',
            fontSize: '1.1rem',
            fontWeight: '700',
            fontFamily: 'var(--font-heading)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer',
            paddingBottom: '8px',
            borderBottom: adminTab === 'sales' ? '2px solid hsl(var(--primary))' : '2px solid transparent',
            transition: 'var(--transition-smooth)'
          }}
        >
          <BarChart3 size={18} />
          Sales & Analytics
        </button>
      </div>

      {/* SUB PANEL 1: CRUD MENU */}
      {adminTab === 'menu' && (
        <div className="admin-crud-grid" style={{ display: 'grid', alignItems: 'start' }}>
          
          {/* Form Create/Edit */}
          <form
            onSubmit={handleSubmit}
            className="glass-panel"
            style={{
              padding: '24px',
              borderRadius: 'var(--border-radius-lg)',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '4px', color: '#fff' }}>
              {editingItem ? 'Edit Menu Item' : 'Add New Dish'}
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.8rem', color: 'hsl(var(--text-secondary))', fontWeight: '600' }}>Dish Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="e.g. Ghee Roast Dosa"
                required
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  padding: '10px 14px',
                  borderRadius: 'var(--border-radius-sm)',
                  color: '#fff',
                  outline: 'none',
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.8rem', color: 'hsl(var(--text-secondary))', fontWeight: '600' }}>Price (₹)</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  placeholder="₹ Price"
                  min="0"
                  required
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    padding: '10px 14px',
                    borderRadius: 'var(--border-radius-sm)',
                    color: '#fff',
                    outline: 'none',
                  }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.8rem', color: 'hsl(var(--text-secondary))', fontWeight: '600' }}>Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    padding: '10px 14px',
                    borderRadius: 'var(--border-radius-sm)',
                    color: '#fff',
                    outline: 'none',
                  }}
                >
                  <option value="Breakfast" style={{ background: '#121214' }}>Breakfast</option>
                  <option value="Main Course" style={{ background: '#121214' }}>Main Course</option>
                  <option value="Snacks" style={{ background: '#121214' }}>Snacks</option>
                  <option value="Beverages" style={{ background: '#121214' }}>Beverages</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.8rem', color: 'hsl(var(--text-secondary))', fontWeight: '600' }}>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Delicious ingredients, serving style..."
                rows="3"
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  padding: '10px 14px',
                  borderRadius: 'var(--border-radius-sm)',
                  color: '#fff',
                  outline: 'none',
                  resize: 'none'
                }}
              />
            </div>

            {/* Presets and URL images */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.8rem', color: 'hsl(var(--text-secondary))', fontWeight: '600' }}>Image Presets (Click to choose)</label>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
                {PRESET_IMAGES.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => selectPresetImage(preset.url)}
                    style={{
                      background: formData.image === preset.url ? 'hsl(var(--primary) / 0.15)' : 'rgba(255,255,255,0.02)',
                      border: formData.image === preset.url ? '1px solid hsl(var(--primary))' : '1px solid rgba(255,255,255,0.08)',
                      padding: '4px 10px',
                      borderRadius: '20px',
                      color: formData.image === preset.url ? 'hsl(var(--primary))' : 'hsl(var(--text-secondary))',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                      transition: 'var(--transition-smooth)'
                    }}
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
              <input
                type="url"
                name="image"
                value={formData.image}
                onChange={handleInputChange}
                placeholder="Or paste custom image URL"
                required
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  padding: '10px 14px',
                  borderRadius: 'var(--border-radius-sm)',
                  color: '#fff',
                  outline: 'none',
                  fontSize: '0.8rem'
                }}
              />
            </div>

            {/* Form actions */}
            <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                <Save size={16} />
                {editingItem ? 'Save Updates' : 'Add Item'}
              </button>
              
              {editingItem && (
                <button type="button" onClick={handleCancelEdit} className="btn btn-secondary">
                  Cancel
                </button>
              )}
            </div>
          </form>

          {/* Menu Table/Listing */}
          <div className="glass-panel" style={{ padding: '24px', borderRadius: 'var(--border-radius-lg)', overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#fff' }}>Dish Catalog ({menu.length})</h3>
              <button
                onClick={resetMenu}
                className="btn btn-secondary btn-sm"
                style={{ display: 'flex', alignItems: 'center', gap: '4px', border: '1px solid rgba(245,158,11,0.2)' }}
              >
                <RotateCcw size={13} />
                Restore Seed Defaults
              </button>
            </div>

            {/* Responsive catalog list */}
            <div style={{ overflowY: 'auto', maxHeight: '440px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {menu.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    padding: '12px',
                    borderRadius: 'var(--border-radius-md)',
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid rgba(255,255,255,0.04)',
                    transition: 'var(--transition-smooth)'
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{ width: '56px', height: '56px', objectFit: 'cover', borderRadius: '8px' }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: '600', color: '#fff' }}>{item.name}</h4>
                      <span
                        style={{
                          fontSize: '0.7rem',
                          background: 'rgba(255,255,255,0.05)',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          color: 'hsl(var(--text-secondary))'
                        }}
                      >
                        {item.category}
                      </span>
                    </div>
                    <p style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.75rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: '2px' }}>
                      {item.description || 'No description provided.'}
                    </p>
                  </div>

                  <span style={{ fontSize: '1.1rem', fontWeight: '700', color: 'hsl(var(--primary))' }}>
                    ₹{item.price}
                  </span>

                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      onClick={() => handleEditClick(item)}
                      style={{
                        background: 'rgba(255,255,255,0.05)',
                        border: 'none',
                        color: 'hsl(var(--primary))',
                        width: '32px',
                        height: '32px',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                    >
                      <Edit2 size={14} />
                    </button>

                    <button
                      onClick={() => deleteMenuItem(item.id)}
                      style={{
                        background: 'rgba(255,255,255,0.05)',
                        border: 'none',
                        color: 'hsl(var(--danger) / 0.8)',
                        width: '32px',
                        height: '32px',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB PANEL 2: SALES HISTORY & CHARTS */}
      {adminTab === 'sales' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Dashboard Summary stats row */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#fff' }}>Monthly Summary</h3>
            
            {/* Month Filter Picker */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.85rem', color: 'hsl(var(--text-secondary))' }}>Select Billing Month:</span>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  padding: '8px 12px',
                  borderRadius: 'var(--border-radius-sm)',
                  color: '#fff',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                {availableMonths.map((m) => (
                  <option key={m} value={m} style={{ background: '#121214' }}>
                    {new Date(m + '-02').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Cards metrics */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
            <div className="glass-panel" style={{ padding: '20px', borderRadius: 'var(--border-radius-md)', borderLeft: '3px solid hsl(var(--primary))' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'hsl(var(--text-secondary))', fontSize: '0.85rem' }}>
                <span>Monthly Revenue</span>
                <IndianRupee size={16} color="hsl(var(--primary))" />
              </div>
              <h2 style={{ fontSize: '2rem', fontWeight: '800', color: '#fff', marginTop: '6px' }}>
                ₹{monthlyStats.revenue.toLocaleString('en-IN')}.00
              </h2>
              <span style={{ fontSize: '0.75rem', color: '#10b981', display: 'flex', gap: '4px', marginTop: '4px' }}>
                +14.8% growth vs last month
              </span>
            </div>

            <div className="glass-panel" style={{ padding: '20px', borderRadius: 'var(--border-radius-md)', borderLeft: '3px solid #3b82f6' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'hsl(var(--text-secondary))', fontSize: '0.85rem' }}>
                <span>Total Bills Settled</span>
                <ShoppingBag size={16} color="#3b82f6" />
              </div>
              <h2 style={{ fontSize: '2rem', fontWeight: '800', color: '#fff', marginTop: '6px' }}>
                {monthlyStats.count} Transactions
              </h2>
              <span style={{ fontSize: '0.75rem', color: '#10b981', display: 'flex', gap: '4px', marginTop: '4px' }}>
                100% successful gateway settlement
              </span>
            </div>

            <div className="glass-panel" style={{ padding: '20px', borderRadius: 'var(--border-radius-md)', borderLeft: '3px solid #10b981' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'hsl(var(--text-secondary))', fontSize: '0.85rem' }}>
                <span>Average Order Value (AOV)</span>
                <PieChart size={16} color="#10b981" />
              </div>
              <h2 style={{ fontSize: '2rem', fontWeight: '800', color: '#fff', marginTop: '6px' }}>
                ₹{Math.round(monthlyStats.aov).toLocaleString('en-IN')}.00
              </h2>
              <span style={{ fontSize: '0.75rem', color: 'hsl(var(--text-muted))', display: 'flex', gap: '4px', marginTop: '4px' }}>
                Average spend per dining customer
              </span>
            </div>
          </div>

          {/* Graphics dashboard Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '20px', minHeight: '300px' }}>
            
            {/* CHART 1: Monthly sales line trend */}
            <div className="glass-panel" style={{ padding: '24px', borderRadius: 'var(--border-radius-lg)', display: 'flex', flexDirection: 'column' }}>
              <h4 style={{ fontSize: '1rem', fontWeight: '700', color: '#fff', marginBottom: '20px' }}>Revenue Trend (Past 4 Months)</h4>
              
              <div style={{ flex: 1, position: 'relative', minHeight: '180px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', padding: '10px 20px 24px 20px' }}>
                
                {/* SVG Line Graph */}
                <svg
                  style={{
                    position: 'absolute',
                    top: 10,
                    left: 20,
                    width: 'calc(100% - 40px)',
                    height: 'calc(100% - 34px)',
                    overflow: 'visible'
                  }}
                >
                  <defs>
                    <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  
                  {/* Grid Lines */}
                  <line x1="0%" y1="0%" x2="100%" y2="0%" stroke="rgba(255,255,255,0.04)" strokeDasharray="3,3" />
                  <line x1="0%" y1="50%" x2="100%" y2="50%" stroke="rgba(255,255,255,0.04)" strokeDasharray="3,3" />
                  <line x1="0%" y1="100%" x2="100%" y2="100%" stroke="rgba(255,255,255,0.04)" strokeDasharray="3,3" />
                  
                  {/* Glowing Smooth Curve (4 data points) */}
                  <path
                    d={`M 0,${120 - (historicalTrend[0]?.rev / 200)} 
                       C 50,${120 - (historicalTrend[1]?.rev / 200)} 
                         120,${120 - (historicalTrend[2]?.rev / 200)} 
                         240,${120 - (historicalTrend[3]?.rev / 200)}`}
                    fill="none"
                    stroke="hsl(var(--primary))"
                    strokeWidth="3.5"
                    style={{ filter: 'drop-shadow(0 0 4px hsl(var(--primary) / 0.5))' }}
                  />
                  
                  {/* Fill under the curve */}
                  <path
                    d={`M 0,120 
                       L 0,${120 - (historicalTrend[0]?.rev / 200)} 
                       C 50,${120 - (historicalTrend[1]?.rev / 200)} 
                         120,${120 - (historicalTrend[2]?.rev / 200)} 
                         240,${120 - (historicalTrend[3]?.rev / 200)}
                       L 240,120 Z`}
                    fill="url(#chartGlow)"
                  />

                  {/* Draw circular dot values on data points */}
                  {historicalTrend.map((data, idx) => {
                    const xPercent = (idx / 3) * 100;
                    const yVal = 120 - (data.rev / 200);
                    return (
                      <g key={data.month}>
                        <circle
                          cx={`${xPercent}%`}
                          cy={yVal}
                          r="5"
                          fill="hsl(var(--primary))"
                          stroke="#fff"
                          strokeWidth="1.5"
                        />
                        <text
                          x={`${xPercent}%`}
                          y={yVal - 10}
                          fill="#fff"
                          fontSize="9"
                          fontWeight="bold"
                          textAnchor="middle"
                        >
                          ₹{Math.round(data.rev).toLocaleString()}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {/* X Axis Labels */}
                {historicalTrend.map((data) => (
                  <span
                    key={data.month}
                    style={{
                      fontSize: '0.75rem',
                      color: 'hsl(var(--text-secondary))',
                      fontWeight: '600',
                      marginTop: '8px'
                    }}
                  >
                    {new Date(data.month + '-02').toLocaleDateString('en-US', { month: 'short' })}
                  </span>
                ))}
              </div>
            </div>

            {/* CHART 2: Horizontal popular items count */}
            <div className="glass-panel" style={{ padding: '24px', borderRadius: 'var(--border-radius-lg)', display: 'flex', flexDirection: 'column' }}>
              <h4 style={{ fontSize: '1rem', fontWeight: '700', color: '#fff', marginBottom: '16px' }}>Top Selling Items (Count)</h4>
              
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '14px', justifyContent: 'center' }}>
                {popularItems.length === 0 ? (
                  <div style={{ textAlign: 'center', color: 'hsl(var(--text-muted))', fontSize: '0.85rem' }}>
                    No sales recorded for this month.
                  </div>
                ) : (
                  popularItems.map((item, idx) => {
                    // Normalize bar width
                    const maxQty = Math.max(...popularItems.map(x => x.qty));
                    const widthPercent = (item.qty / maxQty) * 80; // keep some space for count label
                    
                    return (
                      <div key={item.name} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: '600' }}>
                          <span style={{ color: '#fff' }}>{item.name}</span>
                          <span style={{ color: 'hsl(var(--primary))' }}>{item.qty} units sold</span>
                        </div>
                        {/* Custom Bar progress drawing */}
                        <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.03)', borderRadius: '4px', overflow: 'hidden' }}>
                          <div
                            style={{
                              width: `${widthPercent}%`,
                              height: '100%',
                              borderRadius: '4px',
                              background: idx === 0 
                                ? 'linear-gradient(90deg, hsl(var(--primary)), hsl(var(--primary-hover)))' 
                                : 'rgba(245, 158, 11, 0.45)',
                              boxShadow: idx === 0 ? '0 0 10px hsl(var(--primary) / 0.3)' : 'none',
                              transition: 'width 1s cubic-bezier(0.175, 0.885, 0.32, 1)'
                            }}
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default AdminPanel;
