import React, { useState, useRef } from 'react';
import ImageUpload from './ImageUpload';

// --- REUSABLE IMAGE CARD LIST EDITOR ---
const ImageCardListEditor = ({ title, items = [], onItemAdd, onItemDelete, onItemUpdate }) => {
    const [newItemName, setNewItemName] = useState('');

    const handleAdd = () => {
        if (newItemName.trim()) {
            onItemAdd(newItemName);
            setNewItemName('');
        }
    };

    return (
        <div>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: '#374151' }}>{title} ({items.length})</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                {items.map((item, idx) => {
                    const isObject = typeof item === 'object' && item !== null;
                    const name = isObject ? item.name : item;
                    const image = isObject ? item.image : '/images/placeholder.jpg';

                    return (
                        <div key={idx} style={{
                            background: 'white',
                            borderRadius: '16px',
                            overflow: 'hidden',
                            border: '1px solid #f1f5f9',
                            textAlign: 'center',
                            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
                            transition: 'all 0.3s'
                        }}
                            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = '0 20px 25px -5px rgba(0,0,0,0.1)'; }}
                            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0,0,0,0.05)'; }}
                        >
                            <div style={{ height: '140px', background: '#f8fafc', position: 'relative' }}>
                                <ImageUpload
                                    currentImage={image}
                                    onImageChange={(newUrl) => {
                                        const updatedItem = isObject ? { ...item, image: newUrl } : { name: item, image: newUrl };
                                        onItemUpdate(idx, updatedItem);
                                    }}
                                />
                            </div>
                            <div style={{ padding: '1rem' }}>
                                <div style={{ fontWeight: '700', marginBottom: '0.75rem', fontSize: '0.95rem', color: '#1e293b' }}>{name}</div>
                                <button onClick={() => onItemDelete(idx)} style={{ width: '100%', color: '#e11d48', border: 'none', background: '#fff1f2', padding: '0.5rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '600', transition: 'background 0.2s' }} onMouseEnter={e => e.target.style.background = '#ffe4e6'} onMouseLeave={e => e.target.style.background = '#fff1f2'}>Remove</button>
                            </div>
                        </div>
                    );
                })}

                {/* Add New Card */}
                <div style={{
                    background: '#f8fafc',
                    borderRadius: '16px',
                    border: '2px dashed #3b82f6',
                    padding: '1rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    minHeight: '210px'
                }}>
                    <input
                        type="text"
                        placeholder={`New ${title.slice(0, -1)} Name`}
                        value={newItemName}
                        onChange={e => setNewItemName(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleAdd()}
                        style={{
                            padding: '0.7rem',
                            marginBottom: '0.8rem',
                            width: '100%',
                            border: '1px solid #93c5fd',
                            borderRadius: '8px',
                            textAlign: 'center',
                            fontSize: '0.9rem'
                        }}
                    />
                    <button onClick={handleAdd} disabled={!newItemName.trim()}
                        style={{
                            background: newItemName.trim() ? '#2563eb' : '#93c5fd',
                            color: 'white',
                            border: 'none',
                            padding: '0.6rem',
                            borderRadius: '8px',
                            cursor: newItemName.trim() ? 'pointer' : 'default',
                            fontWeight: '700',
                            fontSize: '0.85rem'
                        }}>
                        + Add {title.slice(0, -1)}
                    </button>
                    <p style={{ margin: '0.5rem 0 0', fontSize: '0.7rem', color: '#64748b', textAlign: 'center' }}>
                        Add name first, then upload image
                    </p>
                </div>
            </div>
        </div>
    );
};

// --- CATERING EDITOR ---
const CateringEditor = ({ service, onUpdate }) => {
    const cuisines = service.customization.cuisines || [];
    const categories = service.customization.categories || {};
    const itemsRef = useRef(null);
    const [editingCuisine, setEditingCuisine] = useState(null);
    const [newCuisineName, setNewCuisineName] = useState('');
    const [newItemName, setNewItemName] = useState('');

    // Per-cuisine additional categories state
    const [newCatName, setNewCatName] = useState('');
    const [newCatExtraPrice, setNewCatExtraPrice] = useState(50);

    // Prefix map for matching categories to cuisines
    const prefixMap = {
        'Kerala Traditional Sadhya': 'kerala_',
        'Nasrani Sadhya': 'nas_',
        'North Indian': 'ni_',
        'Chinese': 'chi_'
    };

    const updateCuisines = (newCuisines) => {
        onUpdate({
            ...service,
            customization: { ...service.customization, cuisines: newCuisines }
        });
    };

    const updateCategories = (newCategories) => {
        onUpdate({
            ...service,
            customization: { ...service.customization, categories: newCategories }
        });
    };

    const addCuisine = () => {
        if (newCuisineName.trim()) {
            const newCuisines = [...cuisines, {
                name: newCuisineName,
                image: '/images/placeholder.jpg',
                price: 0,
                fixed_items: [],
                includes: {}
            }];
            updateCuisines(newCuisines);
            setNewCuisineName('');
            setEditingCuisine(newCuisineName);
            setTimeout(() => itemsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
        }
    };

    const deleteCuisine = (index) => {
        const cuisineName = cuisines[index].name;
        const newCuisines = cuisines.filter((_, i) => i !== index);
        updateCuisines(newCuisines);
        if (editingCuisine === cuisineName) setEditingCuisine(null);
    };

    const updateCuisineImage = (index, newUrl) => {
        const newCuisines = [...cuisines];
        newCuisines[index].image = newUrl;
        updateCuisines(newCuisines);
    };

    const updateCuisinePrice = (index, newPrice) => {
        const newCuisines = [...cuisines];
        newCuisines[index].price = Number(newPrice) || 0;
        updateCuisines(newCuisines);
    };

    const handleEditClick = (name) => {
        setEditingCuisine(name);
        setTimeout(() => itemsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    };

    // --- Cuisine Menu Management (Fixed & Additional) ---

    const targetCuisine = cuisines.find(c => c.name === editingCuisine);
    const cuisineIndex = cuisines.findIndex(c => c.name === editingCuisine);

    const updateCurrentCuisine = (updates) => {
        if (cuisineIndex === -1) return;
        const newCuisines = [...cuisines];
        newCuisines[cuisineIndex] = { ...newCuisines[cuisineIndex], ...updates };
        updateCuisines(newCuisines);
    };

    // Fixed Items
    const addFixedItem = () => {
        if (!editingCuisine || !newItemName.trim()) return;
        const currentItems = targetCuisine.fixed_items || [];
        updateCurrentCuisine({ fixed_items: [...currentItems, newItemName] });
        setNewItemName('');
    };

    const deleteFixedItem = (idx) => {
        const currentItems = targetCuisine.fixed_items || [];
        updateCurrentCuisine({ fixed_items: currentItems.filter((_, i) => i !== idx) });
    };

    // Additional Dishes — uses global categories keyed by prefix
    const getCuisinePrefix = (cuisineName) => {
        return prefixMap[cuisineName] || cuisineName.toLowerCase().replace(/\s+/g, '_') + '_';
    };

    const getCuisineCategories = (cuisineName) => {
        const prefix = getCuisinePrefix(cuisineName);
        return Object.keys(categories)
            .filter(key => key.startsWith(prefix))
            .map(key => ({ key, ...categories[key], displayName: key.replace(prefix, '').replace(/_/g, ' ') }));
    };

    const addCategory = () => {
        if (!newCatName.trim() || !editingCuisine) return;
        const prefix = getCuisinePrefix(editingCuisine);
        const catKey = prefix + newCatName.toLowerCase().replace(/\s+/g, '_');
        const newCategories = { ...categories, [catKey]: { items: [], extraPrice: Number(newCatExtraPrice) || 0 } };
        updateCategories(newCategories);
        setNewCatName('');
    };

    const deleteCategory = (catKey) => {
        const newCategories = { ...categories };
        delete newCategories[catKey];
        updateCategories(newCategories);
    };

    const updateCategoryExtraPrice = (catKey, value) => {
        const newCategories = { ...categories, [catKey]: { ...categories[catKey], extraPrice: Number(value) || 0 } };
        updateCategories(newCategories);
    };

    const addCategoryItem = (catKey, itemName) => {
        if (!itemName.trim()) return;
        const cat = categories[catKey] || { items: [], extraPrice: 0 };
        const newCategories = { ...categories, [catKey]: { ...cat, items: [...(cat.items || []), itemName] } };
        updateCategories(newCategories);
    };

    const deleteCategoryItem = (catKey, itemIdx) => {
        const cat = categories[catKey];
        if (!cat) return;
        const newCategories = { ...categories, [catKey]: { ...cat, items: cat.items.filter((_, i) => i !== itemIdx) } };
        updateCategories(newCategories);
    };

    return (
        <div style={{ animation: 'fadeIn 0.4s ease-out' }}>
            {!editingCuisine && (
                <>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', fontWeight: 'bold' }}>1</div>
                        <h3 style={{ fontSize: '1.4rem', margin: 0, color: '#0f172a', fontWeight: '800' }}>Cuisine Selection</h3>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                        {cuisines.map((c, idx) => (
                            <div key={idx} style={{
                                background: 'white',
                                borderRadius: '20px',
                                overflow: 'hidden',
                                border: '1px solid #e2e8f0',
                                position: 'relative',
                                boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                            }}>
                                <div style={{ height: '140px', background: '#f8fafc', position: 'relative' }}>
                                    <ImageUpload
                                        currentImage={c.image}
                                        onImageChange={(newUrl) => updateCuisineImage(idx, newUrl)}
                                    />
                                </div>
                                <div style={{ padding: '1.25rem' }}>
                                    <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '1.1rem', fontWeight: '800', color: '#1e293b' }}>{c.name}</h4>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                        <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>{(c.fixed_items || []).length} fixed items</p>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                            <span style={{ fontSize: '0.8rem', color: '#d35400', fontWeight: '700' }}>₹</span>
                                            <input
                                                type="number"
                                                value={c.price || 0}
                                                onChange={e => updateCuisinePrice(idx, e.target.value)}
                                                style={{ width: '60px', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '0.25rem 0.4rem', fontSize: '0.85rem', fontWeight: '700', color: '#d35400' }}
                                                onClick={e => e.stopPropagation()}
                                            />
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                                        <button onClick={() => handleEditClick(c.name)} style={{ flex: 1, padding: '0.6rem', background: '#eff6ff', color: '#1d4ed8', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '0.85rem' }}>Manage Menu</button>
                                        <button onClick={() => deleteCuisine(idx)} style={{ padding: '0.6rem', background: '#fee2e2', color: '#b91c1c', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2M10 11v6M14 11v6" /></svg>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}

                        <div style={{
                            border: '2.5px dashed #3b82f6',
                            borderRadius: '20px',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            minHeight: '240px',
                            padding: '1.5rem',
                            background: '#f8fafc',
                        }}>
                            <h4 style={{ margin: '0 0 1rem 0', color: '#1e293b', fontSize: '1rem', fontWeight: '800' }}>Add New Cuisine</h4>
                            <input
                                type="text"
                                placeholder="Cuisine Name..."
                                value={newCuisineName}
                                onChange={e => setNewCuisineName(e.target.value)}
                                style={{ padding: '0.75rem', borderRadius: '10px', border: '1px solid #cbd5e1', marginBottom: '1rem', width: '100%', textAlign: 'center', fontWeight: '600' }}
                                onKeyDown={(e) => e.key === 'Enter' && addCuisine()}
                            />
                            <button onClick={addCuisine} disabled={!newCuisineName.trim()}
                                style={{
                                    background: newCuisineName.trim() ? '#2563eb' : '#94a3b8',
                                    color: 'white',
                                    border: 'none',
                                    padding: '0.75rem 2rem',
                                    borderRadius: '10px',
                                    cursor: newCuisineName.trim() ? 'pointer' : 'default',
                                    fontWeight: '700',
                                    width: '100%'
                                }}>
                                + Add Cuisine
                            </button>
                            <p style={{ margin: '0.5rem 0 0', fontSize: '0.75rem', color: '#64748b' }}>
                                Add name first, then upload image
                            </p>
                        </div>
                    </div>
                </>
            )}

            {editingCuisine && targetCuisine && (
                <div ref={itemsRef} style={{ animation: 'fadeIn 0.3s' }}>
                    <button onClick={() => setEditingCuisine(null)} style={{ background: 'none', border: 'none', color: '#4f46e5', cursor: 'pointer', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', padding: 0, fontSize: '1rem' }}>
                        ← Back to Cuisines
                    </button>

                    <div style={{ background: 'white', padding: '2.5rem', borderRadius: '24px', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.04)', marginBottom: '3rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '900', color: '#0f172a' }}>Menu for <span style={{ color: '#2563eb' }}>{editingCuisine}</span></h3>
                                <p style={{ margin: '0.5rem 0 0', color: '#64748b' }}>Manage both included and optional dishes for this specific cuisine.</p>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#fff7ed', padding: '0.5rem 1rem', borderRadius: '10px', border: '1px solid #fed7aa' }}>
                                <span style={{ fontSize: '0.85rem', color: '#9a3412', fontWeight: '600' }}>Base Price: ₹</span>
                                <input
                                    type="number"
                                    value={targetCuisine.price || 0}
                                    onChange={e => updateCurrentCuisine({ price: Number(e.target.value) || 0 })}
                                    style={{ width: '70px', border: '1px solid #fed7aa', borderRadius: '6px', padding: '0.3rem', fontSize: '1rem', fontWeight: '800', color: '#d35400', background: 'white' }}
                                />
                            </div>
                        </div>

                        {/* --- FIXED DISHES --- */}
                        <div style={{ marginBottom: '3.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#334155', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }}></div>
                                    Fixed Dishes (Included)
                                </h4>
                                <div style={{ display: 'flex', gap: '0.75rem' }}>
                                    <input
                                        type="text"
                                        placeholder="Add dish name..."
                                        value={newItemName}
                                        onChange={e => setNewItemName(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && addFixedItem()}
                                        style={{ padding: '0.6rem 1rem', borderRadius: '10px', border: '1px solid #cbd5e1', width: '250px', outline: 'none', fontSize: '0.9rem' }}
                                    />
                                    <button onClick={addFixedItem} style={{ padding: '0 1rem', borderRadius: '10px', background: '#10b981', color: 'white', border: 'none', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.9rem' }}>+ Add</button>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.75rem' }}>
                                {(targetCuisine.fixed_items || []).map((item, idx) => (
                                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 1rem', background: '#f0fdf4', borderRadius: '10px', border: '1px solid #bbf7d0' }}>
                                        <span style={{ fontWeight: '600', color: '#166534', fontSize: '0.9rem' }}>✓ {item}</span>
                                        <button onClick={() => deleteFixedItem(idx)} style={{ color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', padding: 0 }}>&times;</button>
                                    </div>
                                ))}
                                {(targetCuisine.fixed_items || []).length === 0 && (
                                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '2rem', color: '#94a3b8', border: '1px dashed #cbd5e1', borderRadius: '12px', fontSize: '0.9rem' }}>No fixed dishes yet.</div>
                                )}
                            </div>
                        </div>

                        {/* --- ADDITIONAL DISHES (from global categories) --- */}
                        <div>
                            <h4 style={{ margin: '0 0 1.5rem 0', fontSize: '1.1rem', fontWeight: '800', color: '#334155', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#3b82f6' }}></div>
                                Additional Dishes (Optional / Extra Cost)
                            </h4>

                            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', background: '#f8fafc', padding: '1.25rem', borderRadius: '16px', border: '1px solid #e2e8f0', flexWrap: 'wrap' }}>
                                <div style={{ flex: 1, minWidth: '200px' }}>
                                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#64748b', marginBottom: '0.4rem' }}>Category Name</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Starters, Desserts"
                                        value={newCatName}
                                        onChange={e => setNewCatName(e.target.value)}
                                        onKeyDown={e => e.key === 'Enter' && addCategory()}
                                        style={{ width: '100%', padding: '0.6rem', borderRadius: '10px', border: '1px solid #cbd5e1', outline: 'none' }}
                                    />
                                </div>
                                <div style={{ width: '120px' }}>
                                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#64748b', marginBottom: '0.4rem' }}>Extra Price (₹)</label>
                                    <input
                                        type="number"
                                        value={newCatExtraPrice}
                                        onChange={e => setNewCatExtraPrice(e.target.value)}
                                        style={{ width: '100%', padding: '0.6rem', borderRadius: '10px', border: '1px solid #cbd5e1', outline: 'none' }}
                                    />
                                </div>
                                <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                                    <button onClick={addCategory} style={{ background: '#3b82f6', color: 'white', border: 'none', height: '40px', padding: '0 1.5rem', borderRadius: '10px', fontWeight: 'bold', cursor: 'pointer' }}>+ Add Category</button>
                                </div>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                {getCuisineCategories(editingCuisine).map(cat => (
                                    <div key={cat.key} style={{ background: '#fff', padding: '1.5rem', borderRadius: '16px', border: '1px solid #f1f5f9', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                                <span style={{ fontWeight: '800', fontSize: '1.1rem', color: '#1e293b', textTransform: 'capitalize' }}>{cat.displayName}</span>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#eff6ff', padding: '0.25rem 0.75rem', borderRadius: '20px' }}>
                                                    <span style={{ fontSize: '0.8rem', color: '#3b82f6', fontWeight: 'bold' }}>₹</span>
                                                    <input
                                                        type="number"
                                                        value={cat.extraPrice}
                                                        onChange={e => updateCategoryExtraPrice(cat.key, e.target.value)}
                                                        style={{ width: '50px', border: 'none', background: 'transparent', fontSize: '0.9rem', color: '#3b82f6', fontWeight: '800', outline: 'none' }}
                                                    />
                                                    <span style={{ fontSize: '0.75rem', color: '#64748b' }}>each</span>
                                                </div>
                                            </div>
                                            <button onClick={() => deleteCategory(cat.key)} style={{ color: '#cbd5e1', background: 'none', border: 'none', cursor: 'pointer' }} onMouseEnter={e => e.target.style.color = '#ef4444'} onMouseLeave={e => e.target.style.color = '#cbd5e1'}>
                                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2M10 11v6M14 11v6" /></svg>
                                            </button>
                                        </div>

                                        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                                            <input
                                                type="text"
                                                placeholder={`Add item to ${cat.displayName}...`}
                                                id={`new-cat-item-${cat.key}`}
                                                onKeyDown={e => {
                                                    if (e.key === 'Enter') {
                                                        addCategoryItem(cat.key, e.target.value);
                                                        e.target.value = '';
                                                    }
                                                }}
                                                style={{ flex: 1, padding: '0.6rem 1rem', borderRadius: '10px', border: '1px solid #f1f5f9', background: '#f8fafc', fontSize: '0.9rem', outline: 'none' }}
                                            />
                                            <button
                                                onClick={() => {
                                                    const el = document.getElementById(`new-cat-item-${cat.key}`);
                                                    addCategoryItem(cat.key, el.value);
                                                    el.value = '';
                                                }}
                                                style={{ padding: '0 1rem', borderRadius: '10px', background: '#334155', color: 'white', border: 'none', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.9rem' }}
                                            >Add</button>
                                        </div>

                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                                            {(cat.items || []).map((item, itemIdx) => (
                                                <div key={itemIdx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.8rem', background: '#f1f5f9', borderRadius: '8px', fontSize: '0.85rem' }}>
                                                    <span style={{ color: '#475569', fontWeight: '600' }}>{item}</span>
                                                    <button onClick={() => deleteCategoryItem(cat.key, itemIdx)} style={{ color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', padding: 0 }}>&times;</button>
                                                </div>
                                            ))}
                                            {(cat.items || []).length === 0 && <p style={{ color: '#94a3b8', fontSize: '0.85rem', width: '100%', margin: '0.5rem 1rem', fontStyle: 'italic' }}>No items yet.</p>}
                                        </div>
                                    </div>
                                ))}
                                {getCuisineCategories(editingCuisine).length === 0 && (
                                    <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8', background: '#f8fafc', borderRadius: '20px', border: '1px dashed #e2e8f0' }}>
                                        No additional categories yet. Add categories like "Starters", "Desserts", or "Rice" above for optional extras.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- CAKE EDITOR ---
const CakeEditor = ({ service, onUpdate }) => {
    const [newFlavorName, setNewFlavorName] = useState('');
    const [newWeight, setNewWeight] = useState('');
    const [newDessert, setNewDessert] = useState({ name: '', price: '', unit: 'per pc', image: '/images/placeholder.jpg' });

    const flavors = service.customization.flavors || [];
    const weights = service.customization.weights || [];
    const desserts = service.customization.desserts || [];

    const updateService = (updatedCustomization) => {
        onUpdate({
            ...service,
            customization: { ...service.customization, ...updatedCustomization }
        });
    };

    const addFlavor = () => {
        if (newFlavorName.trim()) {
            updateService({ flavors: [...flavors, { name: newFlavorName, image: '/images/placeholder.jpg' }] });
            setNewFlavorName('');
        }
    };

    const updateFlavorImage = (index, url) => {
        const newFlavors = [...flavors];
        newFlavors[index].image = url;
        updateService({ flavors: newFlavors });
    };

    const deleteFlavor = (index) => {
        updateService({ flavors: flavors.filter((_, i) => i !== index) });
    };

    const addWeight = () => {
        if (newWeight.trim()) {
            updateService({ weights: [...weights, newWeight] });
            setNewWeight('');
        }
    };

    const deleteWeight = (w) => {
        updateService({ weights: weights.filter(x => x !== w) });
    };

    const addDessert = () => {
        if (newDessert.name.trim()) {
            updateService({ desserts: [...desserts, { ...newDessert, price: Number(newDessert.price) || 0 }] });
            setNewDessert({ name: '', price: '', unit: 'per pc', image: '/images/placeholder.jpg' });
        }
    };

    const deleteDessert = (index) => {
        updateService({ desserts: desserts.filter((_, i) => i !== index) });
    };

    const updateDessertImage = (index, url) => {
        const newDesserts = [...desserts];
        newDesserts[index].image = url;
        updateService({ desserts: newDesserts });
    };

    return (
        <div>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: '#374151' }}>1. Manage Flavors</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                {flavors.map((f, idx) => (
                    <div key={idx} style={{ background: 'white', borderRadius: '12px', overflow: 'hidden', border: '1px solid #e5e7eb', textAlign: 'center' }}>
                        <div style={{ height: '100px', background: '#f3f4f6', position: 'relative' }}>
                            <ImageUpload
                                currentImage={f.image}
                                onImageChange={(newUrl) => updateFlavorImage(idx, newUrl)}
                            />
                        </div>
                        <div style={{ padding: '0.5rem' }}>
                            <div style={{ fontWeight: 'bold' }}>{f.name}</div>
                            <button onClick={() => deleteFlavor(idx)} style={{ marginTop: '0.5rem', color: 'red', border: 'none', background: 'none', cursor: 'pointer', fontSize: '0.8rem' }}>Remove</button>
                        </div>
                    </div>
                ))}

                <div style={{
                    border: '2px dashed #3b82f6',
                    borderRadius: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '160px',
                    padding: '0.5rem',
                    background: '#eff6ff'
                }}>
                    <input
                        type="text"
                        placeholder="Flavor Name"
                        value={newFlavorName}
                        onChange={e => setNewFlavorName(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && addFlavor()}
                        style={{ padding: '0.5rem', marginBottom: '0.5rem', width: '100%', border: '1px solid #93c5fd', borderRadius: '4px' }}
                    />
                    <button onClick={addFlavor} disabled={!newFlavorName.trim()}
                        className="btn-action" style={{ padding: '0.4rem 1rem', fontSize: '0.9rem' }}>+ Add</button>
                </div>
            </div>

            <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: '#374151' }}>2. Manage Weights</h3>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '2rem' }}>
                {weights.map(w => (
                    <div key={w} style={{ padding: '0.5rem 1rem', background: '#fff7ed', border: '1px solid #fdba74', borderRadius: '20px', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        {w}
                        <button onClick={() => deleteWeight(w)} style={{ border: 'none', background: 'none', color: '#c2410c', cursor: 'pointer', fontWeight: 'bold' }}>×</button>
                    </div>
                ))}
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                        type="text"
                        placeholder="New Weight"
                        value={newWeight}
                        onChange={e => setNewWeight(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && addWeight()}
                        style={{ padding: '0.5rem', borderRadius: '20px', border: '1px solid #ddd', width: '100px' }}
                    />
                    <button onClick={addWeight} style={{ width: '40px', height: '40px', background: '#3b82f6', color: 'white', borderRadius: '50%', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>+</button>
                </div>
            </div>

            <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: '#374151' }}>3. Manage Add-ons (Desserts)</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1.5rem' }}>
                {desserts.map((d, idx) => (
                    <div key={idx} style={{ background: 'white', borderRadius: '12px', overflow: 'hidden', border: '1px solid #e5e7eb', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                        <div style={{ height: '120px', background: '#f3f4f6', position: 'relative' }}>
                            <ImageUpload
                                currentImage={d.image}
                                onImageChange={(newUrl) => updateDessertImage(idx, newUrl)}
                            />
                        </div>
                        <div style={{ padding: '1rem' }}>
                            <div style={{ fontWeight: '600', marginBottom: '0.2rem' }}>{d.name}</div>
                            <button onClick={() => deleteDessert(idx)} style={{ width: '100%', padding: '0.4rem', background: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Remove</button>
                        </div>
                    </div>
                ))}
                <div style={{ border: '2px dashed #3b82f6', borderRadius: '12px', padding: '1rem', background: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <h4 style={{ margin: '0 0 0.5rem 0', textAlign: 'center', color: '#1e293b', fontSize: '0.9rem', fontWeight: '800' }}>Add New Dessert</h4>
                    <input type="text" placeholder="Name (e.g. Cupcakes)" value={newDessert.name} onChange={e => setNewDessert({ ...newDessert, name: e.target.value })} style={{ padding: '0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.85rem' }} />
                    <input type="number" placeholder="Price (₹)" value={newDessert.price} onChange={e => setNewDessert({ ...newDessert, price: e.target.value })} style={{ padding: '0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.85rem' }} />
                    <select value={newDessert.unit} onChange={e => setNewDessert({ ...newDessert, unit: e.target.value })} style={{ padding: '0.5rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.85rem' }}>
                        <option value="per pc">per pc</option>
                        <option value="per kg">per kg</option>
                        <option value="per set">per set</option>
                    </select>
                    <button onClick={addDessert} disabled={!newDessert.name} className="btn-action" style={{ marginTop: '0.5rem', padding: '0.5rem', fontSize: '0.8rem' }}>+ Add Dessert</button>
                </div>
            </div>
        </div>
    );
};

// --- MUSIC EDITOR ---
const MusicEditor = ({ service, onUpdate }) => {
    const [newOption, setNewOption] = useState({ name: '', price: '', description: '', image: '/images/placeholder.jpg' });
    const options = service.customization.options || [];

    const addOption = () => {
        if (newOption.name.trim()) {
            onUpdate({
                ...service,
                customization: { ...service.customization, options: [...options, { ...newOption, price: Number(newOption.price) || 0 }] }
            });
            setNewOption({ name: '', price: '', description: '', image: '/images/placeholder.jpg' });
        }
    };

    const deleteOption = (index) => {
        onUpdate({
            ...service,
            customization: { ...service.customization, options: options.filter((_, i) => i !== index) }
        });
    };

    const updateOptionImage = (index, url) => {
        const newOptions = [...options];
        newOptions[index].image = url;
        onUpdate({
            ...service,
            customization: { ...service.customization, options: newOptions }
        });
    };

    return (
        <div>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: '#374151' }}>Manage Music Options (Per Day)</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.5rem' }}>
                {options.map((opt, idx) => {
                    const isObj = typeof opt === 'object' && opt !== null;
                    const name = isObj ? opt.name : opt;
                    const description = isObj ? opt.description : '';
                    const image = isObj ? opt.image : '/images/placeholder.jpg';
                    const price = isObj ? opt.price : 0;

                    return (
                        <div key={idx} style={{ background: 'white', borderRadius: '12px', overflow: 'hidden', border: '1px solid #e5e7eb', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                            <div style={{ height: '140px', background: '#f3f4f6', position: 'relative' }}>
                                <ImageUpload
                                    currentImage={image}
                                    onImageChange={(newUrl) => updateOptionImage(idx, newUrl)}
                                />
                            </div>
                            <div style={{ padding: '1rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                    <span style={{ fontWeight: 'bold', fontSize: '1.05rem' }}>{name}</span>
                                    {price > 0 && <span style={{ color: '#0284c7', fontWeight: '700' }}>₹{price}</span>}
                                </div>
                                <div style={{ fontSize: '0.9rem', color: '#6b7280', marginBottom: '1rem', fontStyle: 'italic' }}>{description}</div>
                                <button onClick={() => deleteOption(idx)} style={{ width: '100%', padding: '0.5rem', background: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '500' }}>Remove Option</button>
                            </div>
                        </div>
                    );
                })}

                <div style={{ border: '2px dashed #0284c7', borderRadius: '12px', padding: '1.5rem', background: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                    <h4 style={{ margin: '0 0 0.5rem 0', textAlign: 'center', color: '#1e293b', fontSize: '0.95rem', fontWeight: '800' }}>Add Music Option</h4>
                    <input type="text" placeholder="Option Name (e.g. Violinist)" value={newOption.name} onChange={e => setNewOption({ ...newOption, name: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '0.9rem' }} />
                    <input type="text" placeholder="Description" value={newOption.description} onChange={e => setNewOption({ ...newOption, description: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '0.9rem' }} />
                    <input type="number" placeholder="Base Price (₹)" value={newOption.price} onChange={e => setNewOption({ ...newOption, price: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #cbd5e1', borderRadius: '8px', fontSize: '0.9rem' }} />
                    <button onClick={addOption} disabled={!newOption.name} className="btn-action" style={{ background: '#0284c7', boxShadow: 'none', padding: '0.6rem' }}>+ Add Music Option</button>
                </div>
            </div>
        </div>
    );
};

// --- EMCEE EDITOR ---
const EmceeEditor = ({ service, onUpdate }) => {
    const types = service.customization.types || [];
    const profiles = service.customization.profiles || [];
    const [activeTypeId, setActiveTypeId] = useState(types.length > 0 ? types[0].id : null);
    const [newProfile, setNewProfile] = useState({ name: '', image: '/images/placeholder.jpg' });

    const activeType = types.find(t => t.id === activeTypeId);

    const getFilteredProfiles = (typeId) => {
        if (!typeId) return [];
        return profiles.filter(p => {
            const s = (p.specialty || '').toLowerCase();
            const t = typeId.toLowerCase();
            return s === t || s === 'both';
        });
    };

    const updateTypeField = (id, field, value) => {
        const newTypes = types.map(t => t.id === id ? { ...t, [field]: value } : t);
        onUpdate({
            ...service,
            customization: { ...service.customization, types: newTypes }
        });
    };

    const addProfileToActiveType = () => {
        if (newProfile.name.trim() && activeType) {
            const specialty = activeType.id.charAt(0).toUpperCase() + activeType.id.slice(1);
            onUpdate({
                ...service,
                customization: { ...service.customization, profiles: [...profiles, { ...newProfile, specialty }] }
            });
            setNewProfile({ name: '', image: '/images/placeholder.jpg' });
        }
    };

    const deleteProfile = (name) => {
        onUpdate({
            ...service,
            customization: { ...service.customization, profiles: profiles.filter(p => p.name !== name) }
        });
    };

    const updateProfileField = (originalName, field, value) => {
        const newProfiles = profiles.map(p => p.name === originalName ? { ...p, [field]: value } : p);
        onUpdate({
            ...service,
            customization: { ...service.customization, profiles: newProfiles }
        });
    };

    const toggleSpecialty = (originalName) => {
        const profile = profiles.find(p => p.name === originalName);
        if (!profile) return;
        const strategies = [...types.map(t => t.id.charAt(0).toUpperCase() + t.id.slice(1)), 'Both'];
        const currentSpecialty = strategies.find(s => s.toLowerCase() === (profile.specialty || '').toLowerCase()) || strategies[0];
        const currentIdx = strategies.indexOf(currentSpecialty);
        const nextSpecialty = strategies[(currentIdx + 1) % strategies.length];
        updateProfileField(originalName, 'specialty', nextSpecialty);
    };

    if (!activeType && types.length > 0) setActiveTypeId(types[0].id);

    return (
        <div>
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid #e5e7eb', paddingBottom: '1rem' }}>
                {types.map(t => (
                    <button
                        key={t.id}
                        onClick={() => setActiveTypeId(t.id)}
                        style={{
                            padding: '0.5rem 1.5rem',
                            borderRadius: '20px',
                            border: 'none',
                            background: activeTypeId === t.id ? '#3b82f6' : '#f3f4f6',
                            color: activeTypeId === t.id ? 'white' : '#4b5563',
                            cursor: 'pointer',
                            fontWeight: '600',
                            transition: 'all 0.2s',
                            boxShadow: activeTypeId === t.id ? '0 2px 4px rgba(59, 130, 246, 0.3)' : 'none'
                        }}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {activeType && (
                <div style={{ animation: 'fadeIn 0.3s' }}>
                    <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem', background: '#f9fafb', padding: '1.5rem', borderRadius: '12px', alignItems: 'start' }}>
                        <div style={{ width: '120px', height: '120px', flexShrink: 0, background: '#e5e7eb', borderRadius: '8px', overflow: 'hidden', position: 'relative' }}>
                            <ImageUpload
                                currentImage={activeType.image}
                                onImageChange={(newUrl) => updateTypeField(activeType.id, 'image', newUrl)}
                            />
                        </div>
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div>
                                <label style={{ fontSize: '0.85rem', color: '#6b7280', display: 'block', marginBottom: '4px' }}>Section Label</label>
                                <input
                                    type="text"
                                    value={activeType.label}
                                    onChange={e => updateTypeField(activeType.id, 'label', e.target.value)}
                                    style={{ width: '100%', padding: '0.5rem', border: '1px solid #ddd', borderRadius: '6px', fontWeight: 'bold' }}
                                />
                            </div>
                            <div>
                                <label style={{ fontSize: '0.85rem', color: '#6b7280', display: 'block', marginBottom: '4px' }}>Description</label>
                                <input
                                    type="text"
                                    value={activeType.description}
                                    onChange={e => updateTypeField(activeType.id, 'description', e.target.value)}
                                    style={{ width: '100%', padding: '0.5rem', border: '1px solid #ddd', borderRadius: '6px' }}
                                />
                            </div>
                        </div>
                    </div>

                    <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: '#374151' }}>
                        Profiles ({activeType.label})
                    </h3>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
                        {getFilteredProfiles(activeType.id).map((p, idx) => (
                            <div key={idx} style={{ display: 'flex', gap: '1rem', alignItems: 'center', background: 'white', border: '1px solid #e5e7eb', padding: '1rem', borderRadius: '8px', position: 'relative' }}>
                                <div style={{ position: 'relative', width: '60px', height: '60px', flexShrink: 0 }}>
                                    <div style={{ width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden' }}>
                                        <ImageUpload
                                            currentImage={p.image}
                                            onImageChange={(newUrl) => updateProfileField(p.name, 'image', newUrl)}
                                        />
                                    </div>
                                </div>
                                <div style={{ flex: 1, display: 'grid', gap: '0.5rem' }}>
                                    <input
                                        type="text"
                                        value={p.name}
                                        onChange={e => updateProfileField(p.name, 'name', e.target.value)}
                                        style={{ fontWeight: 'bold', border: 'none', borderBottom: '1px dashed #ccc', padding: '2px', width: '100%' }}
                                    />
                                    <div
                                        onClick={() => toggleSpecialty(p.name)}
                                        style={{ fontSize: '0.8rem', color: '#6b7280', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', userSelect: 'none' }}
                                        title="Click to change specialty"
                                    >
                                        <span style={{
                                            background: p.specialty === 'Both' ? '#e0e7ff' : '#f3f4f6',
                                            padding: '2px 8px',
                                            borderRadius: '10px',
                                            color: p.specialty === 'Both' ? '#4338ca' : 'inherit',
                                            border: '1px solid transparent',
                                            borderColor: p.specialty === 'Both' ? '#c7d2fe' : '#e5e7eb'
                                        }}>
                                            {p.specialty || activeType.id} <span style={{ fontSize: '0.7em' }}>▼</span>
                                        </span>
                                    </div>
                                </div>
                                <button onClick={() => deleteProfile(p.name)} style={{ color: '#ef4444', border: 'none', background: 'none', cursor: 'pointer', fontSize: '1.2rem', padding: '0 0.5rem' }}>×</button>
                            </div>
                        ))}

                        <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.8rem',
                            background: '#f8fafc',
                            padding: '1.5rem',
                            borderRadius: '12px',
                            border: '2px dashed #3b82f6',
                            justifyContent: 'center',
                            minHeight: '200px'
                        }}>
                            <h4 style={{ margin: 0, textAlign: 'center', color: '#1e293b', fontSize: '0.95rem', fontWeight: '800' }}>Add Host Profile</h4>
                            <input
                                type="text"
                                value={newProfile.name}
                                onChange={e => setNewProfile({ ...newProfile, name: e.target.value })}
                                onKeyDown={e => e.key === 'Enter' && addProfileToActiveType()}
                                placeholder="Host Full Name"
                                style={{ padding: '0.6rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }}
                            />
                            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                <label style={{ fontSize: '0.8rem', color: '#64748b', whiteSpace: 'nowrap' }}>Specialty:</label>
                                <select
                                    style={{ flex: 1, padding: '0.5rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}
                                    value={activeTypeId}
                                    onChange={(e) => setActiveTypeId(e.target.value)}
                                >
                                    {types.map(t => (
                                        <option key={t.id} value={t.id}>{t.label}</option>
                                    ))}
                                    <option value="both">Both (Formal & Interactive)</option>
                                </select>
                            </div>
                            <button onClick={addProfileToActiveType} disabled={!newProfile.name.trim()}
                                className="btn-action"
                                style={{
                                    width: '100%',
                                    background: newProfile.name.trim() ? '#2563eb' : '#93c5fd',
                                    padding: '0.6rem',
                                    fontWeight: '700',
                                    fontSize: '0.85rem'
                                }}>
                                + Add Emcee Profile
                            </button>
                            <p style={{ margin: 0, fontSize: '0.7rem', color: '#64748b', textAlign: 'center' }}>
                                Image can be uploaded after adding
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- DECOR EDITOR ---
const DecorEditor = ({ service, onUpdate }) => {
    const themes = service.customization.themes || [];
    const items = service.customization.items || [];
    const [newDecorItem, setNewDecorItem] = useState({ name: '', price: '' });

    const handleUpdate = (key, newList) => {
        onUpdate({
            ...service,
            customization: { ...service.customization, [key]: newList }
        });
    };

    const addDecorItem = () => {
        if (newDecorItem.name.trim()) {
            handleUpdate('items', [...items, { ...newDecorItem, price: Number(newDecorItem.price) || 0, image: '/images/placeholder.jpg' }]);
            setNewDecorItem({ name: '', price: '' });
        }
    };

    return (
        <div>
            <ImageCardListEditor
                title="Themes"
                listKey="themes"
                items={themes}
                onItemAdd={(name) => {
                    const newItem = { name, image: '/images/placeholder.jpg' };
                    handleUpdate('themes', [...themes, newItem]);
                }}
                onItemDelete={(idx) => handleUpdate('themes', themes.filter((_, i) => i !== idx))}
                onItemUpdate={(idx, updatedItem) => {
                    const newList = [...themes];
                    newList[idx] = updatedItem;
                    handleUpdate('themes', newList);
                }}
            />
            <div style={{ height: '3rem' }} /> {/* Spacer */}
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: '#1e293b' }}>Decor Items</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                {items.map((item, idx) => {
                    const isObj = typeof item === 'object' && item !== null;
                    const name = isObj ? item.name : item;
                    const price = isObj ? item.price : 0;
                    const image = isObj ? item.image : '/images/placeholder.jpg';

                    return (
                        <div key={idx} style={{ background: 'white', borderRadius: '16px', border: '1px solid #f1f5f9', overflow: 'hidden', textAlign: 'center', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                            <div style={{ height: '140px', background: '#f8fafc', position: 'relative' }}>
                                <ImageUpload
                                    currentImage={image}
                                    onImageChange={(newUrl) => {
                                        const newList = [...items];
                                        newList[idx] = isObj ? { ...item, image: newUrl } : { name: item, image: newUrl };
                                        handleUpdate('items', newList);
                                    }}
                                />
                            </div>
                            <div style={{ padding: '1rem' }}>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => {
                                        const newList = [...items];
                                        newList[idx] = isObj ? { ...item, name: e.target.value } : { name: e.target.value, image: '/images/placeholder.jpg' };
                                        handleUpdate('items', newList);
                                    }}
                                    style={{ fontWeight: '700', marginBottom: '0.25rem', fontSize: '0.95rem', width: '100%', border: 'none', textAlign: 'center', outline: 'none' }}
                                />
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', marginBottom: '0.75rem' }}>
                                    <span style={{ color: '#059669', fontWeight: '700' }}>₹</span>
                                    <input
                                        type="number"
                                        value={price}
                                        onChange={(e) => {
                                            const newList = [...items];
                                            newList[idx] = isObj ? { ...item, price: Number(e.target.value) } : { name: item, price: Number(e.target.value), image: '/images/placeholder.jpg' };
                                            handleUpdate('items', newList);
                                        }}
                                        style={{ width: '80px', border: 'none', fontSize: '0.9rem', color: '#059669', fontWeight: '700', outline: 'none' }}
                                    />
                                </div>
                                <button onClick={() => handleUpdate('items', items.filter((_, i) => i !== idx))} style={{ width: '100%', color: '#e11d48', border: 'none', background: '#fff1f2', padding: '0.5rem', borderRadius: '8px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '600' }}>Remove</button>
                            </div>
                        </div>
                    );
                })}

                {/* Add New Decor Item */}
                <div style={{ border: '2px dashed #059669', borderRadius: '16px', padding: '1.5rem', background: '#f0fdf4', display: 'flex', flexDirection: 'column', gap: '0.8rem', minHeight: '260px', justifyContent: 'center' }}>
                    <h4 style={{ margin: 0, textAlign: 'center', color: '#065f46', fontSize: '0.95rem', fontWeight: '800' }}>Add Decor Item</h4>
                    <input
                        type="text"
                        placeholder="Item Name"
                        value={newDecorItem.name}
                        onChange={e => setNewDecorItem({ ...newDecorItem, name: e.target.value })}
                        style={{ padding: '0.6rem', borderRadius: '8px', border: '1px solid #b7e4c7', fontSize: '0.9rem' }}
                    />
                    <input
                        type="number"
                        placeholder="Price (₹)"
                        value={newDecorItem.price}
                        onChange={e => setNewDecorItem({ ...newDecorItem, price: e.target.value })}
                        style={{ padding: '0.6rem', borderRadius: '8px', border: '1px solid #b7e4c7', fontSize: '0.9rem' }}
                    />
                    <button
                        onClick={addDecorItem}
                        disabled={!newDecorItem.name.trim()}
                        className="btn-action"
                        style={{ background: '#059669', padding: '0.6rem' }}
                    >+ Add Item</button>
                </div>
            </div>
        </div>
    );
};

// --- PHOTOGRAPHY EDITOR ---
const PhotographyEditor = ({ service, onUpdate }) => {
    const sessions = service.customization.sessions || [];
    const addons = service.customization.addons || [];

    const updateService = (updatedCustomization) => {
        onUpdate({
            ...service,
            customization: { ...service.customization, ...updatedCustomization }
        });
    };

    const [newSession, setNewSession] = useState({ name: '', price: 0, description: '' });
    const [newAddon, setNewAddon] = useState({ name: '', price: 0, description: '', type: 'per-day' });

    const addSession = () => {
        if (newSession.name.trim()) {
            updateService({ sessions: [...sessions, { ...newSession, price: Number(newSession.price) }] });
            setNewSession({ name: '', price: 0, description: '' });
        }
    };

    const addAddon = () => {
        if (newAddon.name.trim()) {
            updateService({ addons: [...addons, { ...newAddon, price: Number(newAddon.price) }] });
            setNewAddon({ name: '', price: 0, description: '', type: 'per-day' });
        }
    };

    const deleteSession = (idx) => {
        updateService({ sessions: sessions.filter((_, i) => i !== idx) });
    };

    const deleteAddon = (idx) => {
        updateService({ addons: addons.filter((_, i) => i !== idx) });
    };

    return (
        <div>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: '#0369a1' }}>1. Special Sessions</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                {sessions.map((s, idx) => (
                    <div key={idx} style={{ background: '#f0f9ff', border: '1px solid #bae6fd', padding: '1rem', borderRadius: '12px', position: 'relative' }}>
                        <div style={{ fontWeight: 'bold', color: '#0369a1', fontSize: '1.1rem' }}>{s.name}</div>
                        <div style={{ fontSize: '0.9rem', color: '#64748b', margin: '0.3rem 0' }}>{s.description}</div>
                        <div style={{ fontWeight: '700', color: '#0ea5e9' }}>₹{s.price.toLocaleString()}</div>
                        <button onClick={() => deleteSession(idx)} style={{ position: 'absolute', top: '0.5rem', right: '0.5rem', color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}>&times;</button>
                    </div>
                ))}
                {/* Add New Session */}
                <div style={{ border: '2px dashed #0ea5e9', borderRadius: '12px', padding: '1.2rem', background: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                    <h4 style={{ margin: '0 0 0.4rem 0', textAlign: 'center', color: '#1e293b', fontSize: '0.95rem', fontWeight: '800' }}>Add Special Session</h4>
                    <input type="text" placeholder="Session Name (e.g. Haldi)" value={newSession.name} onChange={e => setNewSession({ ...newSession, name: e.target.value })} style={{ padding: '0.6rem', borderRadius: '8px', border: '1px solid #bae6fd', fontSize: '0.9rem' }} />
                    <input type="text" placeholder="Description" value={newSession.description} onChange={e => setNewSession({ ...newSession, description: e.target.value })} style={{ padding: '0.6rem', borderRadius: '8px', border: '1px solid #bae6fd', fontSize: '0.9rem' }} />
                    <input type="number" placeholder="Session Price (₹)" value={newSession.price || ''} onChange={e => setNewSession({ ...newSession, price: e.target.value })} style={{ padding: '0.6rem', borderRadius: '8px', border: '1px solid #bae6fd', fontSize: '0.9rem' }} />
                    <button onClick={addSession} disabled={!newSession.name} className="btn-action" style={{ padding: '0.6rem', background: '#0ea5e9' }}>+ Add Session</button>
                </div>
            </div>

            <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: '#0369a1' }}>2. Service Add-ons</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
                {addons.map((a, idx) => (
                    <div key={idx} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: '1rem', borderRadius: '12px', position: 'relative' }}>
                        <div style={{ fontWeight: 'bold', color: '#1e293b', fontSize: '1.1rem' }}>{a.name}</div>
                        <div style={{ fontSize: '0.9rem', color: '#64748b', margin: '0.3rem 0' }}>{a.description}</div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontWeight: '700', color: '#0284c7' }}>₹{a.price.toLocaleString()}</span>
                            <span style={{ fontSize: '0.75rem', padding: '2px 8px', background: '#e0f2fe', color: '#0284c7', borderRadius: '10px', fontWeight: 'bold' }}>{a.type === 'per-day' ? 'PER DAY' : 'FIXED'}</span>
                        </div>
                        <button onClick={() => deleteAddon(idx)} style={{ position: 'absolute', top: '0.5rem', right: '0.5rem', color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}>&times;</button>
                    </div>
                ))}
                {/* Add New Add-on */}
                <div style={{ border: '2px dashed #94a3b8', borderRadius: '12px', padding: '1.2rem', background: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                    <h4 style={{ margin: '0 0 0.4rem 0', textAlign: 'center', color: '#1e293b', fontSize: '0.95rem', fontWeight: '800' }}>Add Service Add-on</h4>
                    <input type="text" placeholder="Add-on Name (e.g. Drone)" value={newAddon.name} onChange={e => setNewAddon({ ...newAddon, name: e.target.value })} style={{ padding: '0.6rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }} />
                    <input type="text" placeholder="Description" value={newAddon.description} onChange={e => setNewAddon({ ...newAddon, description: e.target.value })} style={{ padding: '0.6rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }} />
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <input type="number" placeholder="Price (₹)" value={newAddon.price || ''} onChange={e => setNewAddon({ ...newAddon, price: e.target.value })} style={{ flex: 1, padding: '0.6rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.9rem' }} />
                        <select value={newAddon.type} onChange={e => setNewAddon({ ...newAddon, type: e.target.value })} style={{ padding: '0.6rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem' }}>
                            <option value="per-day">Per Day</option>
                            <option value="fixed">Fixed</option>
                        </select>
                    </div>
                    <button onClick={addAddon} disabled={!newAddon.name} className="btn-action" style={{ padding: '0.6rem', background: '#6b7280' }}>+ Add Add-on</button>
                </div>
            </div>
        </div>
    );
};

// --- GENERIC LIST SERVICE EDITOR ---
const GenericListServiceEditor = ({ service, onUpdate }) => {
    const keys = Object.keys(service.customization || {});
    const listKeys = keys.filter(k => Array.isArray(service.customization[k]));

    const handleListUpdate = (key, newList) => {
        onUpdate({
            ...service,
            customization: { ...service.customization, [key]: newList }
        });
    };

    if (listKeys.length === 0) return <SmartFallbackEditor service={service} onUpdate={onUpdate} />;

    return (
        <div>
            {listKeys.map(key => (
                <ImageCardListEditor
                    key={key}
                    title={key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1').trim()}
                    listKey={key}
                    items={service.customization[key]}
                    onItemAdd={(name) => {
                        const newItem = { name, image: '/images/placeholder.jpg' };
                        handleListUpdate(key, [...service.customization[key], newItem]);
                    }}
                    onItemDelete={(idx) => {
                        handleListUpdate(key, service.customization[key].filter((_, i) => i !== idx));
                    }}
                    onItemUpdate={(idx, updatedItem) => {
                        const newList = [...service.customization[key]];
                        newList[idx] = updatedItem;
                        handleListUpdate(key, newList);
                    }}
                />
            ))}
        </div>
    );
};

// --- SMART FALLBACK EDITOR ---
const SmartFallbackEditor = ({ service, onUpdate }) => {
    return (
        <div style={{ padding: '1rem', background: '#fffbeb', border: '1px solid #fcd34d', borderRadius: '8px' }}>
            <p>⚠ Structured editor not available for this service type. Editing raw JSON.</p>
            <textarea
                value={JSON.stringify(service.customization, null, 2)}
                onChange={(e) => {
                    try {
                        const parsed = JSON.parse(e.target.value);
                        onUpdate({ ...service, customization: parsed });
                    } catch (_err) { }
                }}
                style={{ width: '100%', height: '300px', fontFamily: 'monospace', padding: '1rem' }}
            />
        </div>
    );
};

const normalizeService = (s) => {
    if (!s) return s;
    const normalized = JSON.parse(JSON.stringify(s));

    if (normalized.type === 'catering' && normalized.customization) {
        const { cuisines = [], checklist = {}, categories = {} } = normalized.customization;

        normalized.customization.cuisines = cuisines.map(c => {
            let currentChecklist = Array.isArray(c.checklist) ? [...c.checklist] : [];

            // Migration Type A: Move legacy global 'checklist' object items into cuisine-specific checklist
            if (checklist[c.name] && Array.isArray(checklist[c.name]) && currentChecklist.length === 0) {
                currentChecklist.push({
                    category: 'Additional Items',
                    items: checklist[c.name],
                    extraPrice: 0
                });
            }

            // Migration Type B: Move legacy tiered 'categories' + 'includes' mapping into cuisine-specific checklist
            if (c.includes && typeof c.includes === 'object' && Object.keys(categories).length > 0) {
                Object.keys(c.includes).forEach(catId => {
                    const catData = categories[catId];
                    if (catData && Array.isArray(catData.items) && catData.items.length > 0) {
                        // Avoid duplicates if already migrated or present
                        const exists = currentChecklist.some(existing => existing.category === catId || existing.category === (catData.label || catId));
                        if (!exists) {
                            currentChecklist.push({
                                category: catId.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
                                items: catData.items,
                                extraPrice: catData.extraPrice || 0
                            });
                        }
                    }
                });
            }

            return {
                ...c,
                fixed_items: Array.isArray(c.fixed_items) ? c.fixed_items : [],
                checklist: currentChecklist
            };
        });
    }
    return normalized;
};

// --- MAIN COMPONENT ---
const VisualServiceEditor = ({ service, onSave, onCancel }) => {
    const [editedService, setEditedService] = useState(normalizeService(service));

    const SERVICE_TYPES = [
        { id: 'catering', label: 'Catering' },
        { id: 'cake', label: 'Cake' },
        { id: 'emcee', label: 'Emcee' },
        { id: 'decor', label: 'Decor' },
        { id: 'photography', label: 'Photography' },
        { id: 'music', label: 'Music' }
    ];

    const handleSave = () => {
        onSave(editedService);
    };

    const updateBasic = (field, value) => {
        setEditedService({ ...editedService, [field]: value });
    };

    const containerStyle = {
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        background: '#f3f4f6', zIndex: 10000, overflowY: 'auto',
        display: 'flex', flexDirection: 'column'
    };

    const navbarStyle = {
        background: 'white', padding: '1rem 2rem',
        borderBottom: '1px solid #e5e7eb',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        position: 'sticky', top: 0, zIndex: 100
    };

    return (
        <div style={containerStyle}>
            <div style={navbarStyle}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <button onClick={onCancel} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#666' }}>
                        ← Back
                    </button>
                    <div>
                        <h2 style={{ margin: 0, fontSize: '1.2rem' }}>{service.id ? `Editing ${service.title}` : 'Create New Service'}</h2>
                    </div>
                </div>
                <div>
                    <button onClick={handleSave} className="btn-action" style={{ padding: '0.5rem 2rem' }}>Save Changes</button>
                </div>
            </div>

            <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto', width: '100%' }}>
                <div style={{ background: 'white', padding: '2rem', borderRadius: '16px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', marginBottom: '2rem' }}>
                    <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid #eee', paddingBottom: '0.5rem' }}>Basic Details</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(200px, 1fr) 2fr', gap: '2rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Service Image</label>
                            <div style={{ height: '200px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #e5e7eb', marginBottom: '0.5rem' }}>
                                <ImageUpload
                                    currentImage={editedService.image}
                                    onImageChange={(newUrl) => updateBasic('image', newUrl)}
                                />
                            </div>
                        </div>
                        {/* Input Fields for Title */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', justifyContent: 'center' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Service Title</label>
                                <input
                                    type="text"
                                    value={editedService.title}
                                    onChange={(e) => updateBasic('title', e.target.value)}
                                    style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '6px', fontSize: '1rem' }}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div style={{ background: 'white', padding: '2rem', borderRadius: '16px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                    <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid #eee', paddingBottom: '0.5rem' }}>Customization Options</h3>

                    {editedService.type === 'catering' ? <CateringEditor service={editedService} onUpdate={setEditedService} /> :
                        editedService.type === 'cake' ? <CakeEditor service={editedService} onUpdate={setEditedService} /> :
                            editedService.type === 'emcee' ? <EmceeEditor service={editedService} onUpdate={setEditedService} /> :
                                editedService.type === 'decor' ? <DecorEditor service={editedService} onUpdate={setEditedService} /> :
                                    editedService.type === 'music' ? <MusicEditor service={editedService} onUpdate={setEditedService} /> :
                                        editedService.type === 'photography' ? <PhotographyEditor service={editedService} onUpdate={setEditedService} /> :
                                            <GenericListServiceEditor service={editedService} onUpdate={setEditedService} />
                    }
                </div>
            </div>
        </div>
    );
};

export default VisualServiceEditor;
