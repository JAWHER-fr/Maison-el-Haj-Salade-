import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { toast } from 'react-toastify';

const styles = {
  page: {
    minHeight: '100vh',
    background: '#0e0f0e',
    padding: '2rem',
    maxWidth: '900px',
    margin: '0 auto',
  },
  title: {
    fontFamily: 'Syne, sans-serif',
    fontSize: '2rem',
    fontWeight: 800,
    color: '#f0f2ee',
    marginBottom: '2rem',
  },
  empty: {
    textAlign: 'center',
    padding: '4rem',
    color: '#7a8a7a',
  },
  item: {
    background: '#1c1f1c',
    border: '1px solid #2a2f2a',
    borderRadius: '12px',
    padding: '1.2rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '1rem',
    gap: '1rem',
  },
  itemLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  emoji: {
    fontSize: '2rem',
    width: '60px',
    height: '60px',
    background: '#161816',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemName: {
    fontFamily: 'Syne, sans-serif',
    fontWeight: 700,
    color: '#f0f2ee',
    fontSize: '1rem',
  },
  itemPrice: {
    color: '#7a8a7a',
    fontSize: '0.85rem',
    marginTop: '3px',
  },
  qtyControls: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  qtyBtn: {
    background: '#2a2f2a',
    color: '#f0f2ee',
    border: 'none',
    borderRadius: '6px',
    width: '32px',
    height: '32px',
    fontSize: '1.1rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'DM Sans, sans-serif',
  },
  qty: {
    color: '#f0f2ee',
    fontWeight: 700,
    minWidth: '20px',
    textAlign: 'center',
  },
  deleteBtn: {
    background: 'transparent',
    color: '#e05252',
    border: '1px solid #e05252',
    borderRadius: '8px',
    padding: '6px 12px',
    cursor: 'pointer',
    fontSize: '0.85rem',
    fontFamily: 'DM Sans, sans-serif',
  },
  subtotal: {
    color: '#a8e063',
    fontWeight: 700,
    fontSize: '1rem',
    minWidth: '80px',
    textAlign: 'right',
  },
  summary: {
    background: '#1c1f1c',
    border: '1px solid #2a2f2a',
    borderRadius: '12px',
    padding: '1.5rem',
    marginTop: '2rem',
  },
  summaryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '0.75rem',
    color: '#7a8a7a',
    fontSize: '0.95rem',
  },
  totalRow: {
    display: 'flex',
    justifyContent: 'space-between',
    borderTop: '1px solid #2a2f2a',
    paddingTop: '1rem',
    marginTop: '0.5rem',
  },
  totalLabel: {
    fontFamily: 'Syne, sans-serif',
    fontWeight: 700,
    fontSize: '1.1rem',
    color: '#f0f2ee',
  },
  totalPrice: {
    fontFamily: 'Syne, sans-serif',
    fontWeight: 800,
    fontSize: '1.3rem',
    color: '#a8e063',
  },
  orderBtn: {
    width: '100%',
    background: '#a8e063',
    color: '#0e0f0e',
    border: 'none',
    borderRadius: '10px',
    padding: '14px',
    fontWeight: 700,
    fontSize: '1rem',
    cursor: 'pointer',
    fontFamily: 'Syne, sans-serif',
    marginTop: '1.2rem',
    transition: 'opacity 0.2s',
  },
  clearBtn: {
    width: '100%',
    background: 'transparent',
    color: '#e05252',
    border: '1px solid #e05252',
    borderRadius: '10px',
    padding: '12px',
    fontWeight: 600,
    fontSize: '0.9rem',
    cursor: 'pointer',
    fontFamily: 'DM Sans, sans-serif',
    marginTop: '0.75rem',
  },
};

export default function Cart() {
  const navigate = useNavigate();
  const [cart, setCart]     = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('cart') || '[]');
    setCart(stored);
  }, []);

  const updateCart = (newCart) => {
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };

  const incrementQty = (index) => {
    const newCart = [...cart];
    newCart[index].quantity += 1;
    updateCart(newCart);
  };

  const decrementQty = (index) => {
    const newCart = [...cart];
    if (newCart[index].quantity > 1) {
      newCart[index].quantity -= 1;
    } else {
      newCart.splice(index, 1);
    }
    updateCart(newCart);
  };

  const removeItem = (index) => {
    const newCart = [...cart];
    newCart.splice(index, 1);
    updateCart(newCart);
    toast.info('Produit retiré du panier');
  };

  const clearCart = () => {
    updateCart([]);
    toast.info('Panier vidé');
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const placeOrder = async () => {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!user) {
      toast.warning('Connectez-vous pour commander !');
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      const items = cart.map(item => ({
        product_id: item.product_id,
        quantity:   item.quantity
      }));

      await API.post('/orders/', {
        client_id: user.id,
        items
      });

      updateCart([]);
      toast.success('Commande passée avec succès ! 🎉');
      navigate('/orders');

    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur lors de la commande');
    } finally {
      setLoading(false);
    }
  };

  const emoji = (name) => {
    if (name?.toLowerCase().includes('salade')) return '🥗';
    if (name?.toLowerCase().includes('harissa')) return '🌶️';
    return '🍽️';
  };

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>🛒 Mon Panier</h1>

      {cart.length === 0 ? (
        <div style={styles.empty}>
          <div style={{fontSize: '4rem', marginBottom: '1rem'}}>🛒</div>
          <p style={{fontSize: '1.1rem', marginBottom: '1rem'}}>Votre panier est vide</p>
          <button
            onClick={() => navigate('/')}
            style={{...styles.orderBtn, width: 'auto', padding: '12px 24px'}}
          >
            Voir les produits →
          </button>
        </div>
      ) : (
        <>
          {/* Articles */}
          {cart.map((item, index) => (
            <div key={index} style={styles.item}>
              <div style={styles.itemLeft}>
                <div style={styles.emoji}>{emoji(item.name)}</div>
                <div>
                  <div style={styles.itemName}>{item.name}</div>
                  <div style={styles.itemPrice}>{item.price} DT / unité</div>
                </div>
              </div>

              <div style={styles.qtyControls}>
                <button style={styles.qtyBtn} onClick={() => decrementQty(index)}>−</button>
                <span style={styles.qty}>{item.quantity}</span>
                <button style={styles.qtyBtn} onClick={() => incrementQty(index)}>+</button>
              </div>

              <div style={styles.subtotal}>
                {(item.price * item.quantity).toFixed(2)} DT
              </div>

              <button style={styles.deleteBtn} onClick={() => removeItem(index)}>
                Retirer
              </button>
            </div>
          ))}

          {/* Résumé */}
          <div style={styles.summary}>
            {cart.map((item, i) => (
              <div key={i} style={styles.summaryRow}>
                <span>{item.name} × {item.quantity}</span>
                <span>{(item.price * item.quantity).toFixed(2)} DT</span>
              </div>
            ))}

            <div style={styles.totalRow}>
              <span style={styles.totalLabel}>Total</span>
              <span style={styles.totalPrice}>{total.toFixed(2)} DT</span>
            </div>

            <button
              style={{...styles.orderBtn, opacity: loading ? 0.7 : 1}}
              onClick={placeOrder}
              disabled={loading}
            >
              {loading ? 'Commande en cours...' : '✅ Passer la commande'}
            </button>

            <button style={styles.clearBtn} onClick={clearCart}>
              🗑️ Vider le panier
            </button>
          </div>
        </>
      )}
    </div>
  );
}
