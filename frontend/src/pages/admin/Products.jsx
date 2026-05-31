import React, { useState, useEffect, useRef } from 'react';
import API from '../../api/axios';
import { toast } from 'react-toastify';

const styles = {
  page: { minHeight: '100vh', background: '#0e0f0e', padding: '2rem', maxWidth: '1100px', margin: '0 auto', fontFamily: 'DM Sans, sans-serif' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' },
  title: { fontFamily: 'Syne, sans-serif', fontSize: '2rem', fontWeight: 800, color: '#f0f2ee' },
  addBtn: { background: '#a8e063', color: '#0e0f0e', border: 'none', borderRadius: '10px', padding: '12px 20px', fontWeight: 700, cursor: 'pointer', fontFamily: 'Syne, sans-serif', fontSize: '0.95rem' },
  form: { background: '#1c1f1c', border: '1px solid #2a2f2a', borderRadius: '14px', padding: '1.5rem', marginBottom: '2rem' },
  formTitle: { fontFamily: 'Syne, sans-serif', fontWeight: 700, color: '#f0f2ee', marginBottom: '1.2rem', fontSize: '1.1rem' },
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' },
  label: { display: 'block', color: '#7a8a7a', fontSize: '0.8rem', marginBottom: '5px', fontWeight: 500 },
  input: { width: '100%', background: '#0e0f0e', border: '1px solid #2a2f2a', borderRadius: '8px', padding: '10px 14px', color: '#f0f2ee', fontSize: '0.9rem', marginBottom: '1rem', outline: 'none', fontFamily: 'DM Sans, sans-serif', boxSizing: 'border-box' },
  select: { width: '100%', background: '#0e0f0e', border: '1px solid #2a2f2a', borderRadius: '8px', padding: '10px 14px', color: '#f0f2ee', fontSize: '0.9rem', marginBottom: '1rem', outline: 'none', fontFamily: 'DM Sans, sans-serif' },
  submitBtn: { background: '#a8e063', color: '#0e0f0e', border: 'none', borderRadius: '8px', padding: '11px 24px', fontWeight: 700, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' },
  cancelBtn: { background: 'transparent', color: '#7a8a7a', border: '1px solid #2a2f2a', borderRadius: '8px', padding: '10px 20px', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', marginLeft: '0.75rem' },
  table: { width: '100%', background: '#1c1f1c', border: '1px solid #2a2f2a', borderRadius: '12px', overflow: 'hidden', borderCollapse: 'collapse' },
  th: { background: '#161816', padding: '12px 16px', textAlign: 'left', color: '#7a8a7a', fontSize: '0.78rem', fontWeight: 600, textTransform: 'uppercase', borderBottom: '1px solid #2a2f2a' },
  td: { padding: '12px 16px', color: '#f0f2ee', fontSize: '0.9rem', borderBottom: '1px solid #2a2f2a' },
  deleteBtn: { background: 'transparent', color: '#e05252', border: '1px solid #e05252', borderRadius: '6px', padding: '5px 10px', cursor: 'pointer', fontSize: '0.8rem', fontFamily: 'DM Sans, sans-serif' },
  galleryBtn: { background: '#1c2a2a', color: '#63c8e0', border: '1px solid #63c8e040', borderRadius: '6px', padding: '5px 10px', cursor: 'pointer', fontSize: '0.8rem', fontFamily: 'DM Sans, sans-serif', marginRight: '0.4rem' },
  badge: (cat) => ({ background: cat === 'salade' ? '#1c2a1c' : '#2a1c1c', color: cat === 'salade' ? '#63e08a' : '#e05252', borderRadius: '20px', padding: '3px 10px', fontSize: '0.75rem', fontWeight: 600 }),

  /* Modal galerie admin */
  overlay: { position: 'fixed', inset: 0, background: '#000000ee', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' },
  modal: { background: '#1c1f1c', border: '1px solid #2a2f2a', borderRadius: '20px', width: '100%', maxWidth: '700px', maxHeight: '90vh', overflow: 'auto' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem 1.5rem', borderBottom: '1px solid #2a2f2a', position: 'sticky', top: 0, background: '#1c1f1c', zIndex: 1 },
  modalTitle: { fontFamily: 'Syne, sans-serif', fontWeight: 700, color: '#f0f2ee', fontSize: '1.05rem' },
  closeBtn: { background: '#2a2f2a', color: '#f0f2ee', border: 'none', borderRadius: '8px', width: '32px', height: '32px', cursor: 'pointer', fontSize: '1rem' },

  /* Upload zone */
  uploadZone: { border: '2px dashed #2a2f2a', borderRadius: '12px', padding: '1.5rem', textAlign: 'center', cursor: 'pointer', marginBottom: '1.25rem', transition: 'border-color 0.2s' },
  uploadIcon: { fontSize: '2rem', marginBottom: '0.5rem' },
  uploadText: { color: '#7a8a7a', fontSize: '0.88rem' },

  /* Grille photos */
  photoGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.75rem', padding: '1rem 1.5rem' },
  photoItem: { position: 'relative', borderRadius: '10px', overflow: 'hidden', background: '#161816', aspectRatio: '1' },
  photoImg: { width: '100%', height: '100%', objectFit: 'cover' },
  photoDelete: { position: 'absolute', top: '6px', right: '6px', background: '#e0525299', color: '#fff', border: 'none', borderRadius: '6px', width: '26px', height: '26px', cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  photoCaption: { position: 'absolute', bottom: 0, left: 0, right: 0, background: '#0e0f0ecc', color: '#f0f2ee', fontSize: '0.7rem', padding: '4px 6px', backdropFilter: 'blur(4px)' },
};

const emptyForm = { name: '', description: '', price: '', stock: '', category: 'salade', image_url: '' };

export default function AdminProducts() {
  const [products, setProducts]     = useState([]);
  const [showForm, setShowForm]     = useState(false);
  const [form, setForm]             = useState(emptyForm);
  const [loading, setLoading]       = useState(false);

  // Galerie admin
  const [galleryModal, setGalleryModal] = useState(null); // produit sélectionné
  const [galleryImages, setGalleryImages] = useState([]);
  const [urlInput, setUrlInput]     = useState('');
  const [captionInput, setCaptionInput] = useState('');
  const [uploading, setUploading]   = useState(false);
  const fileInputRef = useRef();

  const loadProducts = () => { API.get('/products/').then(res => setProducts(res.data)).catch(() => {}); };
  useEffect(() => { loadProducts(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      await API.post('/products/', { name: form.name, description: form.description, price: parseFloat(form.price), stock: parseInt(form.stock), category: form.category, image_url: form.image_url || null });
      toast.success('Produit ajouté ! ✅'); setForm(emptyForm); setShowForm(false); loadProducts();
    } catch (err) { toast.error(err.response?.data?.error || 'Erreur'); } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer ce produit ?')) return;
    try { await API.delete(`/products/${id}`); toast.success('Produit supprimé'); loadProducts(); } catch { toast.error('Erreur'); }
  };

  /* ── Galerie ── */
  const openGallery = async (product) => {
    setGalleryModal(product);
    const res = await API.get(`/products/${product.id}/images`);
    setGalleryImages(res.data.images || []);
  };

  const addByUrl = async () => {
    if (!urlInput.trim()) return toast.error('URL obligatoire');
    try {
      await API.post(`/products/${galleryModal.id}/images`, { image_url: urlInput.trim(), caption: captionInput });
      toast.success('Photo ajoutée ✅'); setUrlInput(''); setCaptionInput('');
      const res = await API.get(`/products/${galleryModal.id}/images`);
      setGalleryImages(res.data.images || []);
    } catch (err) { toast.error(err.response?.data?.error || 'Erreur'); }
  };

  const uploadFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('image', file);
    fd.append('caption', captionInput);
    try {
      await API.post(`/products/${galleryModal.id}/images/upload`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Photo uploadée ✅'); setCaptionInput('');
      const res = await API.get(`/products/${galleryModal.id}/images`);
      setGalleryImages(res.data.images || []);
    } catch (err) { toast.error(err.response?.data?.error || 'Erreur'); } finally { setUploading(false); e.target.value = ''; }
  };

  const deletePhoto = async (imageId) => {
    if (!window.confirm('Supprimer cette photo ?')) return;
    try {
      await API.delete(`/products/${galleryModal.id}/images/${imageId}`);
      toast.success('Photo supprimée');
      setGalleryImages(prev => prev.filter(i => i.id !== imageId));
    } catch { toast.error('Erreur'); }
  };

  const imgSrc = (url) => url ? `http://localhost:5000${url.startsWith('/') ? url : '/' + url}` : null;

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h1 style={styles.title}>🥗 Gestion Produits</h1>
        <button style={styles.addBtn} onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Annuler' : '+ Ajouter produit'}
        </button>
      </div>

      {showForm && (
        <div style={styles.form}>
          <div style={styles.formTitle}>Nouveau produit</div>
          <form onSubmit={handleSubmit}>
            <div style={styles.grid2}>
              <div>
                <label style={styles.label}>Nom</label>
                <input style={styles.input} name="name" value={form.name} onChange={handleChange} required placeholder="Nom du produit"
                  onFocus={e => e.target.style.borderColor='#a8e063'} onBlur={e => e.target.style.borderColor='#2a2f2a'} />
              </div>
              <div>
                <label style={styles.label}>Catégorie</label>
                <select style={styles.select} name="category" value={form.category} onChange={handleChange}>
                  <option value="salade">🥗 Salade</option>
                  <option value="harissa">🌶️ Harissa</option>
                </select>
              </div>
            </div>
            <label style={styles.label}>Description</label>
            <input style={styles.input} name="description" value={form.description} onChange={handleChange} placeholder="Description"
              onFocus={e => e.target.style.borderColor='#a8e063'} onBlur={e => e.target.style.borderColor='#2a2f2a'} />
            <div style={styles.grid2}>
              <div>
                <label style={styles.label}>Prix (DT)</label>
                <input style={styles.input} name="price" type="number" step="0.001" value={form.price} onChange={handleChange} required placeholder="0.000"
                  onFocus={e => e.target.style.borderColor='#a8e063'} onBlur={e => e.target.style.borderColor='#2a2f2a'} />
              </div>
              <div>
                <label style={styles.label}>Stock</label>
                <input style={styles.input} name="stock" type="number" value={form.stock} onChange={handleChange} required placeholder="0"
                  onFocus={e => e.target.style.borderColor='#a8e063'} onBlur={e => e.target.style.borderColor='#2a2f2a'} />
              </div>
            </div>
            <label style={styles.label}>Image principale (URL ou chemin)</label>
            <input style={styles.input} name="image_url" value={form.image_url} onChange={handleChange} placeholder="/static/images/products/..."
              onFocus={e => e.target.style.borderColor='#a8e063'} onBlur={e => e.target.style.borderColor='#2a2f2a'} />
            <button style={styles.submitBtn} type="submit" disabled={loading}>{loading ? 'Ajout...' : '✅ Ajouter'}</button>
            <button style={styles.cancelBtn} type="button" onClick={() => setShowForm(false)}>Annuler</button>
          </form>
        </div>
      )}

      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>#</th>
            <th style={styles.th}>Nom</th>
            <th style={styles.th}>Catégorie</th>
            <th style={styles.th}>Prix</th>
            <th style={styles.th}>Stock</th>
            <th style={styles.th}>Photos</th>
            <th style={styles.th}>Action</th>
          </tr>
        </thead>
        <tbody>
          {products.map(p => (
            <tr key={p.id}>
              <td style={styles.td}>#{p.id}</td>
              <td style={styles.td}>{p.name}</td>
              <td style={styles.td}><span style={styles.badge(p.category)}>{p.category}</span></td>
              <td style={styles.td}>{parseFloat(p.price).toFixed(3)} DT</td>
              <td style={{...styles.td, color: p.stock > 0 ? '#63e08a' : '#e05252'}}>{p.stock}</td>
              <td style={styles.td}>
                <button style={styles.galleryBtn} onClick={() => openGallery(p)}>📸 Gérer photos</button>
              </td>
              <td style={styles.td}>
                <button style={styles.deleteBtn} onClick={() => handleDelete(p.id)}>Supprimer</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* ── Modal galerie admin ── */}
      {galleryModal && (
        <div style={styles.overlay} onClick={() => setGalleryModal(null)}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>

            <div style={styles.modalHeader}>
              <div style={styles.modalTitle}>📸 Photos — {galleryModal.name}</div>
              <button style={styles.closeBtn} onClick={() => setGalleryModal(null)}>✕</button>
            </div>

            {/* Upload / URL */}
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #2a2f2a' }}>
              <div style={{ color: '#7a8a7a', fontSize: '0.78rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.75rem' }}>
                Ajouter une photo
              </div>
              <label style={styles.label}>Légende (optionnel)</label>
              <input style={{ ...styles.input, marginBottom: '0.75rem' }} placeholder="Ex: Vue de dessus, Conditionnement 400g..."
                value={captionInput} onChange={e => setCaptionInput(e.target.value)}
                onFocus={e => e.target.style.borderColor='#a8e063'} onBlur={e => e.target.style.borderColor='#2a2f2a'} />

              <div style={styles.grid2}>
                {/* Upload fichier */}
                <div
                  style={styles.uploadZone}
                  onClick={() => fileInputRef.current?.click()}
                  onMouseEnter={e => e.currentTarget.style.borderColor='#a8e063'}
                  onMouseLeave={e => e.currentTarget.style.borderColor='#2a2f2a'}
                >
                  <div style={styles.uploadIcon}>{uploading ? '⏳' : '📁'}</div>
                  <div style={styles.uploadText}>{uploading ? 'Upload...' : 'Cliquer pour uploader\nun fichier depuis le PC'}</div>
                  <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={uploadFile} />
                </div>

                {/* Par URL */}
                <div>
                  <label style={styles.label}>Ou coller une URL</label>
                  <input style={{ ...styles.input, marginBottom: '0.5rem' }} placeholder="https://..." value={urlInput} onChange={e => setUrlInput(e.target.value)}
                    onFocus={e => e.target.style.borderColor='#a8e063'} onBlur={e => e.target.style.borderColor='#2a2f2a'} />
                  <button style={styles.submitBtn} onClick={addByUrl}>➕ Ajouter</button>
                </div>
              </div>
            </div>

            {/* Grille photos existantes */}
            <div style={{ padding: '0.75rem 1.5rem 0.5rem', color: '#7a8a7a', fontSize: '0.78rem', fontWeight: 600, textTransform: 'uppercase' }}>
              {galleryImages.length} photo{galleryImages.length !== 1 ? 's' : ''} dans la galerie
            </div>

            {galleryImages.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: '#4a5a4a', fontSize: '0.88rem' }}>
                Aucune photo — ajoutez-en une ci-dessus
              </div>
            ) : (
              <div style={styles.photoGrid}>
                {galleryImages.map(img => (
                  <div key={img.id} style={styles.photoItem}>
                    <img src={imgSrc(img.image_url)} alt={img.caption} style={styles.photoImg}
                      onError={e => { e.target.src = ''; e.target.style.background = '#2a2f2a'; }} />
                    {img.caption && <div style={styles.photoCaption}>{img.caption}</div>}
                    <button style={styles.photoDelete} onClick={() => deletePhoto(img.id)}>✕</button>
                  </div>
                ))}
              </div>
            )}
            <div style={{ height: '1rem' }} />
          </div>
        </div>
      )}
    </div>
  );
}