import React, { createContext, useState, useEffect } from 'react';

export const RestaurantContext = createContext();

const DEFAULT_MENU = [
  {
    id: 'm1',
    name: 'Idly',
    price: 45,
    description: 'Two soft, fluffy steamed rice and lentil cakes served with sambar and fresh coconut chutney.',
    category: 'Breakfast',
    image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'm2',
    name: 'Puttu (Pattu)',
    price: 55,
    description: 'Traditional steamed cylinder of ground rice and grated coconut, served with kadala curry or banana.',
    category: 'Breakfast',
    image: 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'm3',
    name: 'Poori',
    price: 60,
    description: 'Three puffed, golden deep-fried whole wheat breads served with flavorful potato masala.',
    category: 'Breakfast',
    image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'm4',
    name: 'Filter Coffee',
    price: 25,
    description: 'Classic Indian filter coffee brewed with chicory-blended fresh grounds, frothed with hot milk.',
    category: 'Beverages',
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'm5',
    name: 'Masala Tea',
    price: 20,
    description: 'Hot, aromatic milk tea infused with cardamom, ginger, cloves, and fresh tea leaves.',
    category: 'Beverages',
    image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'm6',
    name: 'Medu Vada',
    price: 35,
    description: 'Two crispy, golden deep-fried savory black lentil donuts, spiced with peppercorns and curry leaves.',
    category: 'Snacks',
    image: 'https://images.unsplash.com/photo-1601050690597-df056fb4ce78?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'm7',
    name: 'Pazhampori',
    price: 30,
    description: 'Traditional Keralite snack of ripe banana slices dipped in batter and deep-fried to golden perfection.',
    category: 'Snacks',
    image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'm8',
    name: 'Malabar Biriyani',
    price: 180,
    description: 'Fragrant Khaima rice cooked with rich, slow-braised spices and caramelized onions, layered with paneer & vegetables.',
    category: 'Main Course',
    image: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'm9',
    name: 'Malabar Parotta',
    price: 50,
    description: 'Two layers of flaky, crispy flatbreads, rolled and beaten, served with aromatic veg korma.',
    category: 'Main Course',
    image: 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?auto=format&fit=crop&w=600&q=80'
  }
];

// Helper to generate seed sales history for charts
const generateSeedSales = () => {
  const history = [];
  const months = ['2026-02', '2026-03', '2026-04', '2026-05'];
  
  // Seed random but realistic sales per month
  months.forEach((m, idx) => {
    // 20-30 orders per month
    const orderCount = 25 + Math.floor(Math.random() * 15) + (idx * 5); // gradual upward trend!
    
    for (let i = 0; i < orderCount; i++) {
      // Pick random items
      const itemsCount = 1 + Math.floor(Math.random() * 3);
      const items = [];
      let total = 0;
      
      for (let j = 0; j < itemsCount; j++) {
        const menuItem = DEFAULT_MENU[Math.floor(Math.random() * DEFAULT_MENU.length)];
        const qty = 1 + Math.floor(Math.random() * 2);
        
        // Avoid adding duplicate item in same order
        if (!items.find(x => x.id === menuItem.id)) {
          items.push({
            id: menuItem.id,
            name: menuItem.name,
            price: menuItem.price,
            quantity: qty
          });
          total += menuItem.price * qty;
        }
      }
      
      // Random day in the month
      const day = 1 + Math.floor(Math.random() * 28);
      const hour = 8 + Math.floor(Math.random() * 14); // 8 AM to 10 PM
      const minute = Math.floor(Math.random() * 60);
      const dateStr = `${m}-${day < 10 ? '0' + day : day}T${hour < 10 ? '0' + hour : hour}:${minute < 10 ? '0' + minute : minute}:00`;
      
      history.push({
        id: `ord_${m.replace('-', '')}_${i}_${day}`,
        timestamp: dateStr,
        items,
        total,
        month: m
      });
    }
  });

  return history.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
};

export const RestaurantProvider = ({ children }) => {
  const [menu, setMenu] = useState(() => {
    const local = localStorage.getItem('aroma_menu');
    return local ? JSON.parse(local) : DEFAULT_MENU;
  });

  const [cart, setCart] = useState(() => {
    const local = localStorage.getItem('aroma_cart');
    return local ? JSON.parse(local) : [];
  });

  const [salesHistory, setSalesHistory] = useState(() => {
    const local = localStorage.getItem('aroma_sales');
    return local ? JSON.parse(local) : generateSeedSales();
  });

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('aroma_menu', JSON.stringify(menu));
  }, [menu]);

  useEffect(() => {
    localStorage.setItem('aroma_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('aroma_sales', JSON.stringify(salesHistory));
  }, [salesHistory]);

  // Cart operations
  const addToCart = (item) => {
    setCart((prev) => {
      const existing = prev.find((x) => x.id === item.id);
      if (existing) {
        return prev.map((x) =>
          x.id === item.id ? { ...x, quantity: x.quantity + 1 } : x
        );
      } else {
        return [...prev, { id: item.id, name: item.name, price: item.price, quantity: 1, image: item.image }];
      }
    });
  };

  const removeFromCart = (itemId) => {
    setCart((prev) => {
      const existing = prev.find((x) => x.id === itemId);
      if (!existing) return prev;
      if (existing.quantity === 1) {
        return prev.filter((x) => x.id !== itemId);
      } else {
        return prev.map((x) =>
          x.id === itemId ? { ...x, quantity: x.quantity - 1 } : x
        );
      }
    });
  };

  const updateCartQuantity = (itemId, quantity) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((x) => x.id !== itemId));
    } else {
      setCart((prev) =>
        prev.map((x) => (x.id === itemId ? { ...x, quantity } : x))
      );
    }
  };

  const clearCart = () => {
    setCart([]);
  };

  const checkoutCart = () => {
    if (cart.length === 0) return null;

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const now = new Date();
    const isoString = now.toISOString(); // standard ISO string
    const localISO = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString();
    const currentMonth = localISO.substring(0, 7); // "YYYY-MM"

    const newOrder = {
      id: `ord_${Date.now()}`,
      timestamp: localISO,
      items: [...cart],
      total,
      month: currentMonth
    };

    setSalesHistory((prev) => [...prev, newOrder]);
    setCart([]);
    return newOrder;
  };

  // Menu CRUD operations
  const addMenuItem = (newItem) => {
    const itemWithId = {
      ...newItem,
      id: `m_${Date.now()}`
    };
    setMenu((prev) => [...prev, itemWithId]);
  };

  const updateMenuItem = (updatedItem) => {
    setMenu((prev) =>
      prev.map((item) => (item.id === updatedItem.id ? updatedItem : item))
    );
  };

  const deleteMenuItem = (itemId) => {
    setMenu((prev) => prev.filter((item) => item.id !== itemId));
    // Also remove from cart if present
    setCart((prev) => prev.filter((item) => item.id !== itemId));
  };

  const resetMenu = () => {
    setMenu(DEFAULT_MENU);
  };

  return (
    <RestaurantContext.Provider
      value={{
        menu,
        cart,
        salesHistory,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        checkoutCart,
        addMenuItem,
        updateMenuItem,
        deleteMenuItem,
        resetMenu
      }}
    >
      {children}
    </RestaurantContext.Provider>
  );
};
