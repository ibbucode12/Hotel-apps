import React, { useContext, useState } from 'react';
import { RestaurantContext } from '../context/RestaurantContext';
import QRModal from './QRModal';
import { Trash2, Printer, CreditCard, ShoppingBag, Plus, Minus, X, Coffee, Share2 } from 'lucide-react';

const CustomerPOS = () => {
  const { menu, cart, addToCart, removeFromCart, updateCartQuantity, clearCart, checkoutCart } = useContext(RestaurantContext);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [lastCheckedOutOrder, setLastCheckedOutOrder] = useState(null);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);

  const categories = ['All', 'Breakfast', 'Main Course', 'Snacks', 'Beverages'];

  const filteredMenu = selectedCategory === 'All'
    ? menu
    : menu.filter(item => item.category === selectedCategory);

  // Cart financial calculations
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const taxRate = 0.05; // 5% total GST
  const cgst = subtotal * 0.025;
  const sgst = subtotal * 0.025;
  const total = subtotal + cgst + sgst;

  const handlePayNow = () => {
    if (cart.length === 0) return;
    setIsQRModalOpen(true);
  };

  const handlePaymentSuccess = () => {
    // 1. Log the completed order
    const completedOrder = checkoutCart();
    setLastCheckedOutOrder(completedOrder);
    setIsQRModalOpen(false);

    // 2. Build WhatsApp receipt message automatically
    if (completedOrder) {
      const date    = new Date(completedOrder.timestamp);
      const dateStr = date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
      const timeStr = date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

      const itemLines = completedOrder.items
        .map(i => `  • ${i.name} x${i.quantity}  =  ₹${(i.price * i.quantity).toLocaleString('en-IN')}`)
        .join('\n');

      const subtotal = completedOrder.total / 1.05;
      const cgst    = subtotal * 0.025;
      const sgst    = subtotal * 0.025;

      const message =
`🍽️ *AROMA FUSION* — Payment Receipt
━━━━━━━━━━━━━━━━━━━━
📅 Date : ${dateStr}   🕐 ${timeStr}
🧾 Bill ID : ${completedOrder.id.replace('ord_', '')}
━━━━━━━━━━━━━━━━━━━━
*ITEMS ORDERED*
${itemLines}
━━━━━━━━━━━━━━━━━━━━
Subtotal     :  ₹${subtotal.toFixed(2)}
CGST 2.5%  :  ₹${cgst.toFixed(2)}
SGST 2.5%  :  ₹${sgst.toFixed(2)}
━━━━━━━━━━━━━━━━━━━━
💰 *TOTAL PAID : ₹${completedOrder.total.toLocaleString('en-IN')}.00*
✅ Paid via UPI — salmanismailg-1@okicici
━━━━━━━━━━━━━━━━━━━━
Thank you for dining with us! 🙏
Visit us again soon 😊
— Aroma Fusion, 102 Gourmet Boulevard`;

      // 3. Auto-open WhatsApp after a short delay so receipt modal renders first
      setTimeout(() => {
        window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
      }, 700);
    }

    // 4. Show receipt modal
    setIsReceiptModalOpen(true);
  };

  const handlePrint = () => {
    window.print();
  };

  // Build WhatsApp message from a completed order and open wa.me
  const handleShareReceipt = (order) => {
    if (!order) return;

    const date = new Date(order.timestamp);
    const dateStr = date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    const timeStr = date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

    const itemLines = order.items
      .map(i => `  • ${i.name} x${i.quantity}  = ₹${(i.price * i.quantity).toLocaleString('en-IN')}`)
      .join('\n');

    const subtotal = order.total / 1.05;
    const cgst    = subtotal * 0.025;
    const sgst    = subtotal * 0.025;

    const message =
`🍽️ *AROMA FUSION* — Payment Receipt
━━━━━━━━━━━━━━━━━━━━
📅 Date : ${dateStr}  🕐 ${timeStr}
🧾 Bill ID : ${order.id.replace('ord_','')}
━━━━━━━━━━━━━━━━━━━━
*ITEMS ORDERED*
${itemLines}
━━━━━━━━━━━━━━━━━━━━
Subtotal   : ₹${subtotal.toFixed(2)}
CGST 2.5%  : ₹${cgst.toFixed(2)}
SGST 2.5%  : ₹${sgst.toFixed(2)}
━━━━━━━━━━━━━━━━━━━━
💰 *TOTAL PAID : ₹${order.total.toLocaleString('en-IN')}.00*
✅ Paid via UPI — salmanismailg-1@okicici
━━━━━━━━━━━━━━━━━━━━
Thank you for dining with us! 🙏
Come visit us again 😊`;

    const waUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank');
  };

  return (
    <div className="pos-container" style={{ display: 'flex', width: '100%' }}>
      {/* Menu Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Categories navigation */}
        <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '4px', zIndex: 1 }}>
          {categories.map((cat) => (
            <button
              key={cat}
              className={`pill ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Menu Cards Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
            gap: '20px',
            zIndex: 1
          }}
        >
          {filteredMenu.map((item) => {
            const cartQty = cart.find(x => x.id === item.id)?.quantity || 0;
            return (
              <div
                key={item.id}
                className="glass-card"
                onClick={() => addToCart(item)}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  borderRadius: 'var(--border-radius-md)',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  position: 'relative'
                }}
              >
                {/* Active Cart Badge count */}
                {cartQty > 0 && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '12px',
                      right: '12px',
                      background: 'hsl(var(--primary))',
                      color: '#000',
                      width: '26px',
                      height: '26px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.85rem',
                      fontWeight: '800',
                      boxShadow: '0 0 10px hsl(var(--primary) / 0.5)',
                      zIndex: 10
                    }}
                  >
                    {cartQty}
                  </div>
                )}

                {/* Dish Image */}
                <div style={{ width: '100%', height: '150px', overflow: 'hidden', position: 'relative' }}>
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      transition: 'transform 0.5s ease'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.08)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      bottom: '8px',
                      left: '8px',
                      background: 'rgba(0,0,0,0.6)',
                      backdropFilter: 'blur(4px)',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '0.75rem',
                      color: 'hsl(var(--primary))',
                      fontWeight: '600'
                    }}
                  >
                    {item.category}
                  </div>
                </div>

                {/* Content */}
                <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
                  <div>
                    <h4 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '6px', color: '#fff' }}>
                      {item.name}
                    </h4>
                    <p style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.8rem', lineHeight: '1.4', marginBottom: '16px' }}>
                      {item.description}
                    </p>
                  </div>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                    <span style={{ fontSize: '1.25rem', fontWeight: '800', color: 'hsl(var(--primary))' }}>
                      ₹{item.price}
                    </span>
                    <button
                      className="btn btn-primary btn-sm"
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '6px',
                        padding: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Cart sidebar billing panel */}
      <div className="glass-panel pos-sidebar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '16px', marginBottom: '16px' }}>
          <ShoppingBag color="hsl(var(--primary))" />
          <h3 style={{ fontSize: '1.2rem', fontWeight: '700' }}>Active Billing</h3>
          <span
            style={{
              marginLeft: 'auto',
              background: 'rgba(255,255,255,0.05)',
              padding: '2px 8px',
              borderRadius: '4px',
              fontSize: '0.75rem',
              color: 'hsl(var(--text-secondary))'
            }}
          >
            {cart.reduce((s, x) => s + x.quantity, 0)} Items
          </span>
        </div>

        {/* Cart Item List */}
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '14px', paddingRight: '4px' }}>
          {cart.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '16px', color: 'hsl(var(--text-muted))' }}>
              <Coffee size={48} strokeWidth={1} />
              <span style={{ fontSize: '0.85rem' }}>Select delicious dishes from menu</span>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  background: 'rgba(255,255,255,0.02)',
                  borderRadius: 'var(--border-radius-sm)',
                  padding: '8px 10px',
                  border: '1px solid rgba(255,255,255,0.04)'
                }}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  style={{ width: '48px', height: '48px', objectFit: 'cover', borderRadius: '6px' }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h5 style={{ fontSize: '0.85rem', fontWeight: '600', color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item.name}
                  </h5>
                  <span style={{ fontSize: '0.8rem', color: 'hsl(var(--primary))', fontWeight: '700' }}>
                    ₹{item.price}
                  </span>
                </div>
                
                {/* Quantity adjusters */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    onClick={(e) => { e.stopPropagation(); removeFromCart(item.id); }}
                    style={{ background: 'rgba(255,255,255,0.05)', border: 'none', color: '#fff', borderRadius: '4px', width: '22px', height: '22px', cursor: 'pointer' }}
                  >
                    <Minus size={12} />
                  </button>
                  <span style={{ fontSize: '0.85rem', fontWeight: '700', width: '16px', textAlign: 'center' }}>
                    {item.quantity}
                  </span>
                  <button
                    onClick={(e) => { e.stopPropagation(); addToCart(item); }}
                    style={{ background: 'rgba(255,255,255,0.05)', border: 'none', color: '#fff', borderRadius: '4px', width: '22px', height: '22px', cursor: 'pointer' }}
                  >
                    <Plus size={12} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Tally Math */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '16px', marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'hsl(var(--text-secondary))' }}>
            <span>Subtotal</span>
            <span>₹{subtotal.toLocaleString('en-IN')}.00</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'hsl(var(--text-secondary))' }}>
            <span>CGST (2.5%)</span>
            <span>₹{cgst.toLocaleString('en-IN')}.00</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'hsl(var(--text-secondary))' }}>
            <span>SGST (2.5%)</span>
            <span>₹{sgst.toLocaleString('en-IN')}.00</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: '800', color: '#fff', marginTop: '8px' }}>
            <span>Grand Total</span>
            <span style={{ color: 'hsl(var(--primary))' }}>₹{total.toLocaleString('en-IN')}.00</span>
          </div>
        </div>

        {/* Action POS Buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '20px' }}>
          <button
            onClick={clearCart}
            disabled={cart.length === 0}
            className="btn btn-danger btn-sm"
            style={{ padding: '12px 6px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}
          >
            <Trash2 size={15} />
            Clear
          </button>
          
          <button
            onClick={handlePrint}
            disabled={cart.length === 0}
            className="btn btn-secondary btn-sm"
            style={{ padding: '12px 6px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}
          >
            <Printer size={15} />
            Print Bill
          </button>
          
          <button
            onClick={handlePayNow}
            disabled={cart.length === 0}
            className="btn btn-primary"
            style={{ gridColumn: 'span 2', padding: '14px', fontSize: '0.95rem' }}
          >
            <CreditCard size={18} />
            Pay Now (₹{total.toLocaleString('en-IN')})
          </button>
        </div>
      </div>

      {/* UPI QR Payment Modal */}
      <QRModal
        isOpen={isQRModalOpen}
        onClose={() => setIsQRModalOpen(false)}
        totalAmount={total}
        onSuccess={handlePaymentSuccess}
      />

      {/* SUCCESS INVOICE RECEIPT MODAL (Thermal Receipt Viewer) */}
      {isReceiptModalOpen && lastCheckedOutOrder && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(0, 0, 0, 0.85)',
            backdropFilter: 'blur(8px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            className="glass-panel"
            style={{
              width: '90%',
              maxWidth: '380px',
              borderRadius: 'var(--border-radius-lg)',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              maxHeight: '90vh',
              overflowY: 'auto',
              border: '1px solid rgba(16, 185, 129, 0.2)',
            }}
          >
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '12px', marginBottom: '18px' }}>
              <h4 style={{ color: '#10b981', fontWeight: '700', fontSize: '1.1rem' }}>Receipt Created</h4>
              <button
                onClick={() => setIsReceiptModalOpen(false)}
                style={{ background: 'transparent', border: 'none', color: '#a1a1aa', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Receipt Visualizer Area (Printable thermal receipt) */}
            <div className="printable-area receipt-container" style={{ margin: '0 auto 18px auto' }}>
              <div className="receipt-header">
                <h3>AROMA FUSION</h3>
                <p style={{ fontSize: '0.75rem', margin: '2px 0' }}>102 Gourmet Boulevard, Food City</p>
                <p style={{ fontSize: '0.75rem' }}>Ph: +91 98765 43210</p>
                <p style={{ fontSize: '0.7rem', color: '#444', marginTop: '6px' }}>
                  Bill ID: {lastCheckedOutOrder.id.replace('ord_', '')}
                </p>
                <p style={{ fontSize: '0.7rem', color: '#444' }}>
                  Date: {new Date(lastCheckedOutOrder.timestamp).toLocaleDateString()} &nbsp;
                  Time: {new Date(lastCheckedOutOrder.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>

              <div className="receipt-items">
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '0.75rem', marginBottom: '6px', borderBottom: '1px solid #000', paddingBottom: '4px' }}>
                  <span>ITEM</span>
                  <span style={{ width: '40px', textAlign: 'center' }}>QTY</span>
                  <span>TOTAL</span>
                </div>
                {lastCheckedOutOrder.items.map((item) => (
                  <div key={item.id} className="receipt-item-row">
                    <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</span>
                    <span style={{ width: '40px', textAlign: 'center' }}>{item.quantity}</span>
                    <span>₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="receipt-totals">
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 'normal', marginBottom: '4px' }}>
                  <span>Subtotal:</span>
                  <span>₹{(lastCheckedOutOrder.total / 1.05).toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 'normal', marginBottom: '4px' }}>
                  <span>CGST (2.5%):</span>
                  <span>₹{((lastCheckedOutOrder.total / 1.05) * 0.025).toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 'normal', marginBottom: '6px', borderBottom: '1px dotted #000', paddingBottom: '4px' }}>
                  <span>SGST (2.5%):</span>
                  <span>₹{((lastCheckedOutOrder.total / 1.05) * 0.025).toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem', fontWeight: 'bold' }}>
                  <span>Grand Total:</span>
                  <span>₹{lastCheckedOutOrder.total.toLocaleString('en-IN')}.00</span>
                </div>
              </div>

              <div className="receipt-footer">
                <p style={{ fontWeight: 'bold', marginBottom: '2px' }}>Paid via UPI QR Shield</p>
                <p>Thank you for dining with us!</p>
                <p>Come back soon!</p>
              </div>
            </div>

            {/* Receipt POS Operations */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: 'auto' }}>
              {/* WhatsApp Share — full width, prominent */}
              <button
                onClick={() => handleShareReceipt(lastCheckedOutOrder)}
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius: 'var(--border-radius-sm)',
                  border: 'none',
                  background: 'linear-gradient(135deg, #25D366, #128C7E)',
                  color: '#fff',
                  fontFamily: 'var(--font-heading)',
                  fontWeight: '700',
                  fontSize: '1rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  boxShadow: '0 4px 16px rgba(37,211,102,0.3)',
                  transition: 'var(--transition-smooth)',
                }}
                onMouseEnter={e => e.currentTarget.style.filter = 'brightness(1.1)'}
                onMouseLeave={e => e.currentTarget.style.filter = 'none'}
              >
                <Share2 size={18} />
                Share Receipt via WhatsApp
              </button>

              {/* Print + Close row */}
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={handlePrint}
                  className="btn btn-primary"
                  style={{ flex: 1, padding: '12px' }}
                >
                  <Printer size={16} />
                  Print Bill
                </button>
                <button
                  onClick={() => setIsReceiptModalOpen(false)}
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Screen Hidden Thermal Print Container - ALWAYS IN DOM FOR CONTROL+P OR TRIGGER PRINT */}
      {cart.length > 0 && (
        <div className="printable-area receipt-container" style={{ display: 'none' }}>
          <div className="receipt-header">
            <h3>AROMA FUSION</h3>
            <p style={{ fontSize: '0.75rem', margin: '2px 0' }}>102 Gourmet Boulevard, Food City</p>
            <p style={{ fontSize: '0.75rem' }}>Ph: +91 98765 43210</p>
            <p style={{ fontSize: '0.7rem', color: '#444', marginTop: '6px' }}>POS Billing Bill</p>
            <p style={{ fontSize: '0.7rem', color: '#444' }}>
              Date: {new Date().toLocaleDateString()}
            </p>
          </div>

          <div className="receipt-items">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '0.75rem', marginBottom: '6px', borderBottom: '1px solid #000', paddingBottom: '4px' }}>
              <span>ITEM</span>
              <span style={{ width: '40px', textAlign: 'center' }}>QTY</span>
              <span>TOTAL</span>
            </div>
            {cart.map((item) => (
              <div key={item.id} className="receipt-item-row">
                <span>{item.name}</span>
                <span style={{ width: '40px', textAlign: 'center' }}>{item.quantity}</span>
                <span>₹{item.price * item.quantity}</span>
              </div>
            ))}
          </div>

          <div className="receipt-totals">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 'normal', marginBottom: '4px' }}>
              <span>Subtotal:</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 'normal', marginBottom: '4px' }}>
              <span>CGST (2.5%):</span>
              <span>₹{cgst.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 'normal', marginBottom: '6px', borderBottom: '1px dotted #000', paddingBottom: '4px' }}>
              <span>SGST (2.5%):</span>
              <span>₹{sgst.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem', fontWeight: 'bold' }}>
              <span>Grand Total:</span>
              <span>₹{total.toLocaleString('en-IN')}.00</span>
            </div>
          </div>

          <div className="receipt-footer">
            <p style={{ fontWeight: 'bold', marginBottom: '2px' }}>PENDING TRANSACTION</p>
            <p>Thermal Printed POS Bill</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerPOS;
