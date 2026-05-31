import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { toast } from 'react-toastify';

/* ══════════════════════════════════════════════════════════
   STYLES
══════════════════════════════════════════════════════════ */
const S = {
  page:    { minHeight: '100vh', background: '#0e0f0e', padding: '2rem' },
  hero:    { textAlign: 'center', padding: '3rem 1rem', marginBottom: '3rem' },
  heroTag: {
    display: 'inline-block', background: '#1c1f1c', border: '1px solid #2a2f2a',
    color: '#a8e063', borderRadius: '20px', padding: '4px 14px',
    fontSize: '0.8rem', fontWeight: 600, marginBottom: '1rem', letterSpacing: '1px',
  },
  heroTitle: {
    fontFamily: 'Syne, sans-serif', fontSize: 'clamp(2.5rem, 5vw, 4rem)',
    fontWeight: 800, color: '#f0f2ee', lineHeight: 1.1, marginBottom: '1rem',
  },
  heroAccent: { color: '#a8e063' },
  heroSub: { color: '#7a8a7a', fontSize: '1.1rem', maxWidth: '500px', margin: '0 auto 2rem', lineHeight: 1.6 },

  /* ── Slideshow background ── */
  slideshowWrap: {
    position: 'relative', overflow: 'hidden',
    borderRadius: '0', marginBottom: '0',
  },
  slideImg: (visible) => ({
    position: 'absolute', inset: 0, width: '100%', height: '100%',
    objectFit: 'cover', objectPosition: 'center',
    opacity: visible ? 1 : 0,
    transition: 'opacity 1.2s ease-in-out',
    zIndex: visible ? 1 : 0,
  }),
  slideOverlay: {
    position: 'absolute', inset: 0, zIndex: 2,
    background: 'linear-gradient(to bottom, #0e0f0eaa 0%, #0e0f0e55 40%, #0e0f0ecc 80%, #0e0f0e 100%)',
  },
  heroInner: {
    position: 'relative', zIndex: 3,
    textAlign: 'center', padding: '5rem 1rem 4rem',
  },
  slideDots: {
    position: 'absolute', bottom: '16px', left: '50%',
    transform: 'translateX(-50%)', display: 'flex',
    gap: '6px', zIndex: 4,
  },
  dot: (active) => ({
    width: active ? '20px' : '6px', height: '6px',
    borderRadius: '3px', background: active ? '#a8e063' : '#ffffff60',
    transition: 'all 0.3s', cursor: 'pointer',
  }),
  filters: { display: 'flex', gap: '0.75rem', justifyContent: 'center', marginBottom: '3rem', flexWrap: 'wrap' },
  filterBtn: (active) => ({
    background: active ? '#a8e063' : '#1c1f1c', color: active ? '#0e0f0e' : '#7a8a7a',
    border: `1px solid ${active ? '#a8e063' : '#2a2f2a'}`, borderRadius: '20px',
    padding: '8px 20px', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer',
    fontFamily: 'DM Sans, sans-serif', transition: 'all 0.2s',
  }),
  grid: {
    display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '1.5rem', maxWidth: '1200px', margin: '0 auto',
  },
  card: {
    background: '#1c1f1c', border: '1px solid #2a2f2a',
    borderRadius: '16px', overflow: 'hidden',
    transition: 'transform 0.2s, border-color 0.2s', cursor: 'pointer',
  },

  /* ── Image principale ── */
  imgBox: {
    height: '200px', background: '#161816',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '4rem', position: 'relative', overflow: 'hidden',
  },
  img: { width: '100%', height: '100%', objectFit: 'cover' },
  categoryBadge: {
    position: 'absolute', top: '12px', left: '12px',
    background: '#a8e063', color: '#0e0f0e', borderRadius: '20px',
    padding: '3px 10px', fontSize: '0.75rem', fontWeight: 700, textTransform: 'capitalize',
  },
  /* Badge "voir plus photos" */
  photoBadge: {
    position: 'absolute', bottom: '10px', right: '10px',
    background: '#0e0f0ecc', color: '#f0f2ee', borderRadius: '8px',
    padding: '4px 10px', fontSize: '0.72rem', fontWeight: 600,
    backdropFilter: 'blur(4px)', border: '1px solid #2a2f2a',
    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px',
  },

  /* ── Miniatures ── */
  thumbsRow: {
    display: 'flex', gap: '4px', padding: '6px 8px',
    background: '#161816', borderBottom: '1px solid #2a2f2a', overflowX: 'auto',
  },
  thumb: (active) => ({
    width: '36px', height: '36px', borderRadius: '5px', flexShrink: 0,
    objectFit: 'cover', cursor: 'pointer', opacity: active ? 1 : 0.5,
    border: `2px solid ${active ? '#a8e063' : 'transparent'}`, transition: 'all 0.15s',
  }),

  cardBody: { padding: '1.2rem' },
  cardName: { fontFamily: 'Syne, sans-serif', fontSize: '1.1rem', fontWeight: 700, color: '#f0f2ee', marginBottom: '0.4rem' },
  cardDesc: {
    color: '#7a8a7a', fontSize: '0.85rem', marginBottom: '1rem', lineHeight: 1.5,
    display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
  },
  stock: { color: '#7a8a7a', fontSize: '0.75rem', marginTop: '0.4rem' },
  cardFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  price: { fontFamily: 'Syne, sans-serif', fontSize: '1.2rem', fontWeight: 800, color: '#a8e063' },
  addBtn: {
    background: '#a8e063', color: '#0e0f0e', border: 'none', borderRadius: '8px',
    padding: '8px 16px', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer',
    fontFamily: 'DM Sans, sans-serif', transition: 'opacity 0.2s',
  },
  viewMoreBtn: {
    background: 'transparent', color: '#a8e063', border: '1px solid #a8e06340',
    borderRadius: '6px', padding: '5px 10px', fontSize: '0.75rem', fontWeight: 600,
    cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', marginRight: '0.5rem',
  },

  /* ══ Modal galerie ══ */
  overlay: {
    position: 'fixed', inset: 0, background: '#000000ee',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 1000, padding: '1rem',
  },
  modal: {
    background: '#1c1f1c', border: '1px solid #2a2f2a', borderRadius: '20px',
    width: '100%', maxWidth: '800px', maxHeight: '90vh', overflow: 'hidden',
    display: 'flex', flexDirection: 'column',
  },
  modalHeader: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '1.25rem 1.5rem', borderBottom: '1px solid #2a2f2a',
  },
  modalTitle: { fontFamily: 'Syne, sans-serif', fontWeight: 700, color: '#f0f2ee', fontSize: '1.1rem' },
  closeBtn: {
    background: '#2a2f2a', color: '#f0f2ee', border: 'none',
    borderRadius: '8px', width: '32px', height: '32px', cursor: 'pointer',
    fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  modalImg: { width: '100%', height: '420px', objectFit: 'cover', background: '#161816' },
  modalImgNav: {
    position: 'relative', flexShrink: 0,
  },
  navBtn: (side) => ({
    position: 'absolute', top: '50%', transform: 'translateY(-50%)',
    [side]: '12px', background: '#0e0f0ecc', color: '#f0f2ee',
    border: '1px solid #2a2f2a', borderRadius: '8px', width: '36px', height: '36px',
    cursor: 'pointer', fontSize: '1.1rem', display: 'flex',
    alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)',
  }),
  modalThumbs: {
    display: 'flex', gap: '8px', padding: '1rem 1.5rem',
    overflowX: 'auto', borderTop: '1px solid #2a2f2a', background: '#161816',
  },
  modalThumb: (active) => ({
    width: '64px', height: '64px', borderRadius: '8px', flexShrink: 0,
    objectFit: 'cover', cursor: 'pointer',
    border: `2px solid ${active ? '#a8e063' : '#2a2f2a'}`, transition: 'border 0.15s',
  }),
  modalCaption: {
    padding: '0.75rem 1.5rem 1rem', color: '#7a8a7a', fontSize: '0.85rem',
    fontStyle: 'italic', minHeight: '2rem',
  },
  noImg: { fontSize: '4rem', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '420px' },

  empty:   { textAlign: 'center', padding: '4rem', color: '#7a8a7a' },
  loading: { textAlign: 'center', padding: '4rem', color: '#a8e063', fontSize: '1.2rem' },
};

const emoji = (cat) => cat === 'salade' ? '🥗' : cat === 'harissa' ? '🌶️' : '🍽️';

/* ══════════════════════════════════════════════════════════
   COMPOSANT CARD avec galerie
══════════════════════════════════════════════════════════ */
function ProductCard({ product, onAddToCart, onOpenGallery }) {
  const [gallery, setGallery]   = useState([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [loadedGallery, setLoadedGallery] = useState(false);

  useEffect(() => {
    API.get(`/products/${product.id}/images`)
      .then(r => { setGallery(r.data.images || []); setLoadedGallery(true); })
      .catch(() => setLoadedGallery(true));
  }, [product.id]);

  // Image active : galerie si existe, sinon image_url principale
  const allImages = gallery.length > 0
    ? gallery
    : product.image_url ? [{ id: 0, image_url: product.image_url, caption: '' }] : [];

  const currentImg = allImages[activeIdx]?.image_url || null;

  return (
    <div
      style={S.card}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.borderColor = '#a8e063'; }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = '#2a2f2a'; }}
    >
      {/* ── Image principale ── */}
      <div style={S.imgBox}>
        {currentImg ? (
          <img src={`http://localhost:5000${currentImg.startsWith('/') ? currentImg : '/' + currentImg}`}
            alt={product.name} style={S.img}
            onError={e => { e.target.style.display = 'none'; }}
          />
        ) : (
          <span>{emoji(product.category)}</span>
        )}
        <span style={S.categoryBadge}>{product.category}</span>
        {allImages.length > 1 && (
          <span style={S.photoBadge} onClick={e => { e.stopPropagation(); onOpenGallery(product, gallery); }}>
            📸 {allImages.length} photos
          </span>
        )}
      </div>

      {/* ── Miniatures si plusieurs photos ── */}
      {allImages.length > 1 && (
        <div style={S.thumbsRow}>
          {allImages.map((img, i) => (
            <img
              key={img.id}
              src={`http://localhost:5000${img.image_url.startsWith('/') ? img.image_url : '/' + img.image_url}`}
              alt={`photo ${i+1}`}
              style={S.thumb(i === activeIdx)}
              onClick={() => setActiveIdx(i)}
            />
          ))}
        </div>
      )}

      {/* ── Corps ── */}
      <div style={S.cardBody}>
        <div style={S.cardName}>{product.name}</div>
        <div style={S.cardDesc}>{product.description}</div>
        <div style={S.stock}>
          {product.stock > 0 ? `✅ En stock (${product.stock})` : '❌ Rupture de stock'}
        </div>
        <div style={{ ...S.cardFooter, marginTop: '0.75rem' }}>
          <div style={S.price}>{product.price} DT</div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {allImages.length > 1 && (
              <button style={S.viewMoreBtn} onClick={() => onOpenGallery(product, gallery)}>
                🖼️ Voir plus
              </button>
            )}
            <button
              style={{ ...S.addBtn, opacity: product.stock > 0 ? 1 : 0.4, cursor: product.stock > 0 ? 'pointer' : 'not-allowed' }}
              onClick={() => product.stock > 0 && onAddToCart(product)}
              disabled={product.stock === 0}
            >
              + Ajouter
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   MODAL GALERIE
══════════════════════════════════════════════════════════ */
function GalleryModal({ product, images, onClose, onAddToCart }) {
  const [idx, setIdx] = useState(0);

  // Construire la liste complète (galerie + image principale si pas dans galerie)
  const allImages = images.length > 0
    ? images
    : product.image_url ? [{ id: 0, image_url: product.image_url, caption: '' }] : [];

  const current = allImages[idx];

  const prev = () => setIdx(i => (i - 1 + allImages.length) % allImages.length);
  const next = () => setIdx(i => (i + 1) % allImages.length);

  // Fermer avec Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); if (e.key === 'ArrowLeft') prev(); if (e.key === 'ArrowRight') next(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const imgSrc = (url) => url ? `http://localhost:5000${url.startsWith('/') ? url : '/' + url}` : null;

  return (
    <div style={S.overlay} onClick={onClose}>
      <div style={S.modal} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={S.modalHeader}>
          <div>
            <div style={S.modalTitle}>{product.name}</div>
            <div style={{ color: '#7a8a7a', fontSize: '0.78rem', marginTop: '2px' }}>
              {idx + 1} / {allImages.length} photo{allImages.length > 1 ? 's' : ''}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <div style={S.price}>{product.price} DT</div>
            <button
              style={{ ...S.addBtn, padding: '8px 14px', fontSize: '0.82rem' }}
              onClick={() => { onAddToCart(product); onClose(); }}
              disabled={product.stock === 0}
            >
              🛒 Ajouter
            </button>
            <button style={S.closeBtn} onClick={onClose}>✕</button>
          </div>
        </div>

        {/* Image principale */}
        <div style={S.modalImgNav}>
          {current ? (
            <img src={imgSrc(current.image_url)} alt={current.caption || product.name}
              style={S.modalImg} onError={e => { e.target.style.display = 'none'; }} />
          ) : (
            <div style={S.noImg}>{emoji(product.category)}</div>
          )}
          {allImages.length > 1 && (
            <>
              <button style={S.navBtn('left')} onClick={prev}>‹</button>
              <button style={S.navBtn('right')} onClick={next}>›</button>
            </>
          )}
        </div>

        {/* Caption */}
        {current?.caption && (
          <div style={S.modalCaption}>{current.caption}</div>
        )}

        {/* Miniatures */}
        {allImages.length > 1 && (
          <div style={S.modalThumbs}>
            {allImages.map((img, i) => (
              <img
                key={img.id || i}
                src={imgSrc(img.image_url)}
                alt={`photo ${i+1}`}
                style={S.modalThumb(i === idx)}
                onClick={() => setIdx(i)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   PAGE PRINCIPALE
══════════════════════════════════════════════════════════ */
export default function Home() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [category, setCategory] = useState('tous');
  const [loading, setLoading]   = useState(true);
  const [modal, setModal]       = useState(null); // { product, images }

  // ── Slideshow background ──
  const BG_IMAGES = [
    'http://localhost:5000/static/images/products/WhatsApp%20Image%202026-05-29%20at%2003.20.21.jpeg',
    'http://localhost:5000/static/images/products/WhatsApp%20Image%202026-05-29%20at%2003.20.23.jpeg',
    'http://localhost:5000/static/images/products/WhatsApp%20Image%202026-05-29%20at%2003.20.25%20(1).jpeg',
    'http://localhost:5000/static/images/products/WhatsApp%20Image%202026-05-29%20at%2003.20.25.jpeg',
    'http://localhost:5000/static/images/products/WhatsApp%20Image%202026-05-29%20at%2003.20.27%20(1).jpeg',
    'http://localhost:5000/static/images/products/WhatsApp%20Image%202026-05-29%20at%2003.20.27.jpeg',
    'http://localhost:5000/static/images/products/WhatsApp%20Image%202026-05-29%20at%2003.20.28.jpeg',
    'http://localhost:5000/static/images/products/WhatsApp%20Image%202026-05-29%20at%2003.20.29%20(1).jpeg',
    'http://localhost:5000/static/images/products/WhatsApp%20Image%202026-05-29%20at%2003.20.29.jpeg',
  ];
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setSlideIdx(i => (i + 1) % BG_IMAGES.length);
    }, 4000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    API.get('/products/')
      .then(res => { setProducts(res.data); setFiltered(res.data); })
      .catch(() => toast.error('Erreur chargement produits'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (category === 'tous') setFiltered(products);
    else setFiltered(products.filter(p => p.category === category));
  }, [category, products]);

  const addToCart = useCallback((product) => {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (!user) { toast.warning('Connectez-vous pour commander !'); navigate('/login'); return; }
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existing = cart.find(i => i.product_id === product.id);
    if (existing) existing.quantity += 1;
    else cart.push({ product_id: product.id, name: product.name, price: product.price, quantity: 1, image_url: product.image_url });
    localStorage.setItem('cart', JSON.stringify(cart));
    toast.success(`${product.name} ajouté au panier ! 🛒`);
    window.dispatchEvent(new Event('storage'));
  }, [navigate]);

  const openGallery = (product, images) => setModal({ product, images });

  return (
    <div style={S.page}>
      {/* ── Hero avec slideshow background ── */}
      <div style={{ ...S.slideshowWrap, height: '520px', marginBottom: '3rem', marginLeft: '-2rem', marginRight: '-2rem' }}>
        {/* Images en fond */}
        {BG_IMAGES.map((src, i) => (
          <img key={i} src={src} alt="" style={S.slideImg(i === slideIdx)} />
        ))}
        {/* Overlay dégradé */}
        <div style={S.slideOverlay} />
        {/* Texte hero par-dessus */}
        <div style={S.heroInner}>
          <div style={S.heroTag}>🌿 FAIT MAISON • TUNISIE</div>
          <h1 style={S.heroTitle}>
            La meilleure <span style={S.heroAccent}>Salade Mechouia</span><br />de votre quartier
          </h1>
          <p style={S.heroSub}>Produits artisanaux, frais du jour. Commandez en ligne et savourez chez vous.</p>
        </div>
        {/* Dots navigation */}
        <div style={S.slideDots}>
          {BG_IMAGES.map((_, i) => (
            <div key={i} style={S.dot(i === slideIdx)} onClick={() => setSlideIdx(i)} />
          ))}
        </div>
      </div>

      {/* Filtres */}
      <div style={S.filters}>
        {['tous', 'salade', 'harissa'].map(cat => (
          <button key={cat} style={S.filterBtn(category === cat)} onClick={() => setCategory(cat)}>
            {cat === 'tous' ? '🍽️ Tout' : cat === 'salade' ? '🥗 Salades' : '🌶️ Harissa'}
          </button>
        ))}
      </div>

      {/* Produits */}
      {loading ? (
        <div style={S.loading}>Chargement... ⏳</div>
      ) : filtered.length === 0 ? (
        <div style={S.empty}><div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🥗</div><p>Aucun produit</p></div>
      ) : (
        <div style={S.grid}>
          {filtered.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={addToCart}
              onOpenGallery={openGallery}
            />
          ))}
        </div>
      )}

      {/* Modal galerie */}
      {modal && (
        <GalleryModal
          product={modal.product}
          images={modal.images}
          onClose={() => setModal(null)}
          onAddToCart={addToCart}
        />
      )}
    </div>
  );
}