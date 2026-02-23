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
                        <div key={idx} style={{ background: 'white', borderRadius: '12px', overflow: 'hidden', border: '1px solid #e5e7eb', textAlign: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                            <div style={{ height: '120px', background: '#f3f4f6', position: 'relative' }}>
                                <ImageUpload
                                    currentImage={image}
                                    onImageChange={(newUrl) => {
                                        const updatedItem = isObject ? { ...item, image: newUrl } : { name: item, image: newUrl };
                                        onItemUpdate(idx, updatedItem);
                                    }}
                                />
                            </div>
                            <div style={{ padding: '0.8rem' }}>
                                <div style={{ fontWeight: '600', marginBottom: '0.5rem', fontSize: '0.9rem' }}>{name}</div>
                                <button onClick={() => onItemDelete(idx)} style={{ color: '#ef4444', border: 'none', background: '#fee2e2', padding: '0.3rem 0.8rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '500' }}>Remove</button>
                            </div>
                        </div>
                    );
                })}

                {/* Add New Card */}
                <div style={{
                    border: '2px dashed #3b82f6',
                    borderRadius: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '210px',
                    padding: '1rem',
                    background: '#eff6ff',
                    transition: 'all 0.3s ease',
                    cursor: 'text'
                }}
                    onMouseEnter={e => e.currentTarget.style.background = '#dbeafe'}
                    onMouseLeave={e => e.currentTarget.style.background = '#eff6ff'}
                >
                    <input
                        type="text"
                        placeholder={`New ${title.slice(0, -1)}`}
                        value={newItemName}
                        onChange={e => setNewItemName(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleAdd()}
                        style={{
                            padding: '0.8rem',
                            marginBottom: '1rem',
                            width: '100%',
                            border: '1px solid #93c5fd',
                            borderRadius: '8px',
                            textAlign: 'center',
                            outline: 'none',
                            fontSize: '1rem'
                        }}
                    />
                    <button onClick={handleAdd} disabled={!newItemName.trim()}
                        style={{
                            background: newItemName.trim() ? '#2563eb' : '#93c5fd',
                            color: 'white',
                            border: 'none',
                            padding: '0.6rem 1.5rem',
                            borderRadius: '8px',
                            cursor: newItemName.trim() ? 'pointer' : 'default',
                            fontWeight: '600',
                            boxShadow: newItemName.trim() ? '0 4px 10px rgba(37, 99, 235, 0.3)' : 'none',
                            transition: 'all 0.2s',
                            transform: newItemName.trim() ? 'scale(1.05)' : 'scale(1)'
                        }}>
                        + Add Item
                    </button>
                </div>
            </div>
        </div>
    );
};

// --- CATERING EDITOR ---
const CateringEditor = ({ service, onUpdate }) => {
    const [editingCuisine, setEditingCuisine] = useState(null);
    const [newCuisineName, setNewCuisineName] = useState('');
    const [newItemName, setNewItemName] = useState('');
    const itemsRef = useRef(null);

    const cuisines = service.customization.cuisines || [];
    const checklist = service.customization.checklist || {};

    const addCuisine = () => {
        if (newCuisineName.trim()) {
            const newCuisines = [...cuisines, { name: newCuisineName, image: '/images/placeholder.jpg' }];
            const newChecklist = { ...checklist, [newCuisineName]: [] };
            onUpdate({
                ...service,
                customization: { ...service.customization, cuisines: newCuisines, checklist: newChecklist }
            });
            setNewCuisineName('');
            setEditingCuisine(newCuisineName);
            setTimeout(() => itemsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
        }
    };

    const deleteCuisine = (index) => {
        const cuisineName = cuisines[index].name;
        const newCuisines = cuisines.filter((_, i) => i !== index);
        const newChecklist = { ...checklist };
        delete newChecklist[cuisineName];
        onUpdate({
            ...service,
            customization: { ...service.customization, cuisines: newCuisines, checklist: newChecklist }
        });
        if (editingCuisine === cuisineName) setEditingCuisine(null);
    };

    const updateCuisineImage = (index, newUrl) => {
        const newCuisines = [...cuisines];
        newCuisines[index].image = newUrl;
        onUpdate({
            ...service,
            customization: { ...service.customization, cuisines: newCuisines }
        });
    };

    const addItem = () => {
        if (!editingCuisine || !newItemName.trim()) return;
        const currentItems = checklist[editingCuisine] || [];
        const newChecklist = { ...checklist, [editingCuisine]: [...currentItems, newItemName] };
        onUpdate({
            ...service,
            customization: { ...service.customization, checklist: newChecklist }
        });
        setNewItemName('');
    };

    const deleteItem = (itemIndex) => {
        if (!editingCuisine) return;
        const currentItems = checklist[editingCuisine];
        const newItems = currentItems.filter((_, i) => i !== itemIndex);
        const newChecklist = { ...checklist, [editingCuisine]: newItems };
        onUpdate({
            ...service,
            customization: { ...service.customization, checklist: newChecklist }
        });
    };

    const handleEditClick = (name) => {
        setEditingCuisine(name);
        setTimeout(() => itemsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    };

    return (
        <div>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: '#374151' }}>1. Manage Cuisines</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                {cuisines.map((c, idx) => (
                    <div key={idx} style={{ background: 'white', borderRadius: '12px', overflow: 'hidden', border: editingCuisine === c.name ? '2px solid #3b82f6' : '1px solid #e5e7eb', position: 'relative' }}>
                        <div style={{ height: '120px', background: '#f9fafb', position: 'relative' }}>
                            <ImageUpload
                                currentImage={c.image}
                                onImageChange={(newUrl) => updateCuisineImage(idx, newUrl)}
                            />
                        </div>
                        <div style={{ padding: '1rem' }}>
                            <h4 style={{ margin: '0 0 0.5rem 0' }}>{c.name}</h4>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button onClick={() => handleEditClick(c.name)} style={{ flex: 1, padding: '0.25rem', background: '#eff6ff', color: '#1d4ed8', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Items</button>
                                <button onClick={() => deleteCuisine(idx)} style={{ padding: '0.25rem 0.5rem', background: '#fee2e2', color: '#b91c1c', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Del</button>
                            </div>
                        </div>
                    </div>
                ))}

                <div style={{ border: '2px dashed #d1d5db', borderRadius: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '200px', padding: '1rem' }}>
                    <input
                        type="text"
                        placeholder="Cuisine Name"
                        value={newCuisineName}
                        onChange={e => setNewCuisineName(e.target.value)}
                        style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ddd', marginBottom: '0.5rem', width: '100%', textAlign: 'center' }}
                        onKeyDown={(e) => e.key === 'Enter' && addCuisine()}
                    />
                    <button onClick={addCuisine} disabled={!newCuisineName.trim()}
                        style={{
                            background: newCuisineName.trim() ? '#2563eb' : '#93c5fd',
                            color: 'white',
                            border: 'none',
                            padding: '0.5rem 1.2rem',
                            borderRadius: '6px',
                            cursor: newCuisineName.trim() ? 'pointer' : 'default',
                            fontWeight: '600',
                            boxShadow: newCuisineName.trim() ? '0 4px 6px rgba(37, 99, 235, 0.2)' : 'none',
                            transition: 'all 0.2s'
                        }}>
                        + Add
                    </button>
                </div>
            </div>

            {editingCuisine && (
                <div ref={itemsRef} style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', border: '1px solid #e5e7eb', animation: 'fadeIn 0.3s' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <h3 style={{ margin: 0 }}>Menu Items for <span style={{ color: '#3b82f6' }}>{editingCuisine}</span></h3>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <input
                                type="text"
                                placeholder="Add Item..."
                                value={newItemName}
                                onChange={e => setNewItemName(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && addItem()}
                                style={{ padding: '0.4rem', borderRadius: '4px', border: '1px solid #ddd' }}
                            />
                            <button onClick={addItem} className="btn-action" style={{ padding: '0.4rem 0.8rem', fontSize: '0.9rem', background: newItemName.trim() ? '#2563eb' : '#93c5fd' }}>+</button>
                        </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.5rem' }}>
                        {(checklist[editingCuisine] || []).map((item, idx) => (
                            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem', background: '#f9fafb', borderRadius: '6px', border: '1px solid #f3f4f6' }}>
                                <span>{item}</span>
                                <button onClick={() => deleteItem(idx)} style={{ color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer' }}>×</button>
                            </div>
                        ))}
                        {(checklist[editingCuisine] || []).length === 0 && <p style={{ color: '#999' }}>No items added yet.</p>}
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
        if (newDessert.name.trim() && newDessert.price) {
            updateService({ desserts: [...desserts, { ...newDessert, price: Number(newDessert.price) }] });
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
                            <div style={{ fontSize: '0.9rem', color: '#6b7280', marginBottom: '0.5rem' }}>₹{d.price} / {d.unit}</div>
                            <button onClick={() => deleteDessert(idx)} style={{ width: '100%', padding: '0.4rem', background: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Remove</button>
                        </div>
                    </div>
                ))}
                <div style={{ border: '2px dashed #3b82f6', borderRadius: '12px', padding: '1rem', background: '#eff6ff', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <h4 style={{ margin: 0, textAlign: 'center', color: '#2563eb' }}>Add New</h4>
                    <input type="text" placeholder="Name (e.g. Cupcakes)" value={newDessert.name} onChange={e => setNewDessert({ ...newDessert, name: e.target.value })} style={{ padding: '0.5rem', border: '1px solid #93c5fd', borderRadius: '4px' }} />
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <input type="number" placeholder="Price" value={newDessert.price} onChange={e => setNewDessert({ ...newDessert, price: e.target.value })} style={{ padding: '0.5rem', border: '1px solid #93c5fd', borderRadius: '4px', flex: 1 }} />
                        <select value={newDessert.unit} onChange={e => setNewDessert({ ...newDessert, unit: e.target.value })} style={{ padding: '0.5rem', border: '1px solid #93c5fd', borderRadius: '4px', flex: 1 }}>
                            <option value="per pc">per pc</option>
                            <option value="per dozen">per dozen</option>
                            <option value="per kg">per kg</option>
                        </select>
                    </div>
                    <button onClick={addDessert} disabled={!newDessert.name || !newDessert.price} className="btn-action" style={{ marginTop: '0.5rem' }}>+ Add</button>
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
        if (newOption.name.trim() && newOption.price) {
            onUpdate({
                ...service,
                customization: { ...service.customization, options: [...options, { ...newOption, price: Number(newOption.price) }] }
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
                {options.map((opt, idx) => (
                    <div key={idx} style={{ background: 'white', borderRadius: '12px', overflow: 'hidden', border: '1px solid #e5e7eb', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                        <div style={{ height: '140px', background: '#f3f4f6', position: 'relative' }}>
                            <ImageUpload
                                currentImage={opt.image}
                                onImageChange={(newUrl) => updateOptionImage(idx, newUrl)}
                            />
                        </div>
                        <div style={{ padding: '1rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                <span style={{ fontWeight: 'bold', fontSize: '1.05rem' }}>{opt.name}</span>
                                <span style={{ color: '#0284c7', background: '#e0f2fe', padding: '2px 8px', borderRadius: '8px', fontSize: '0.85rem' }}>₹{opt.price}/day</span>
                            </div>
                            <div style={{ fontSize: '0.9rem', color: '#6b7280', marginBottom: '1rem', fontStyle: 'italic' }}>{opt.description}</div>
                            <button onClick={() => deleteOption(idx)} style={{ width: '100%', padding: '0.5rem', background: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '500' }}>Remove Option</button>
                        </div>
                    </div>
                ))}

                <div style={{ border: '2px dashed #0ea5e9', borderRadius: '12px', padding: '1.5rem', background: '#f0f9ff', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <h4 style={{ margin: 0, textAlign: 'center', color: '#0284c7' }}>Add New Option</h4>
                    <input type="text" placeholder="Option Name (e.g. Violinist)" value={newOption.name} onChange={e => setNewOption({ ...newOption, name: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #bae6fd', borderRadius: '6px' }} />
                    <input type="text" placeholder="Description (e.g. 2 Hours Performance)" value={newOption.description} onChange={e => setNewOption({ ...newOption, description: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #bae6fd', borderRadius: '6px' }} />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ color: '#64748b' }}>₹/day:</span>
                        <input type="number" placeholder="Price" value={newOption.price} onChange={e => setNewOption({ ...newOption, price: e.target.value })} style={{ padding: '0.6rem', border: '1px solid #bae6fd', borderRadius: '6px', flex: 1 }} />
                    </div>
                    <button onClick={addOption} disabled={!newOption.name || !newOption.price} className="btn-action" style={{ background: '#0ea5e9', boxShadow: '0 4px 6px rgba(14, 165, 233, 0.3)' }}>+ Add Option</button>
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
                            gap: '0.5rem',
                            background: '#eff6ff',
                            padding: '1rem',
                            borderRadius: '8px',
                            border: '2px dashed #3b82f6',
                            justifyContent: 'center'
                        }}>
                            <input
                                type="text"
                                value={newProfile.name}
                                onChange={e => setNewProfile({ ...newProfile, name: e.target.value })}
                                onKeyDown={e => e.key === 'Enter' && addProfileToActiveType()}
                                placeholder="New Host Name"
                                style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #93c5fd' }}
                            />
                            <select
                                style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #93c5fd' }}
                                value={activeTypeId}
                                onChange={(e) => setActiveTypeId(e.target.value)}
                            >
                                {types.map(t => (
                                    <option key={t.id} value={t.id}>{t.label}</option>
                                ))}
                            </select>
                            <button onClick={addProfileToActiveType} disabled={!newProfile.name.trim()}
                                className="btn-action"
                                style={{
                                    width: '100%',
                                    background: newProfile.name.trim() ? '#2563eb' : '#93c5fd',
                                    opacity: 1,
                                    cursor: newProfile.name.trim() ? 'pointer' : 'default'
                                }}>
                                + Add Emcee
                            </button>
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

    const handleUpdate = (key, newList) => {
        onUpdate({
            ...service,
            customization: { ...service.customization, [key]: newList }
        });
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
            <ImageCardListEditor
                title="Decor Items"
                listKey="items"
                items={items}
                onItemAdd={(name) => {
                    const newItem = { name, image: '/images/placeholder.jpg' };
                    handleUpdate('items', [...items, newItem]);
                }}
                onItemDelete={(idx) => handleUpdate('items', items.filter((_, i) => i !== idx))}
                onItemUpdate={(idx, updatedItem) => {
                    const newList = [...items];
                    newList[idx] = updatedItem;
                    handleUpdate('items', newList);
                }}
            />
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

// --- MAIN COMPONENT ---
const VisualServiceEditor = ({ service, onSave, onCancel }) => {
    const [editedService, setEditedService] = useState(JSON.parse(JSON.stringify(service))); // Deep copy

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
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Service Title</label>
                                    <input type="text" value={editedService.title} onChange={(e) => updateBasic('title', e.target.value)} style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '6px', fontSize: '1rem' }} />
                                </div>
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Description</label>
                                <textarea value={editedService.description} onChange={(e) => updateBasic('description', e.target.value)} style={{ width: '100%', padding: '0.75rem', border: '1px solid #ddd', borderRadius: '6px', fontSize: '1rem', minHeight: '100px' }} />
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
                                        <GenericListServiceEditor service={editedService} onUpdate={setEditedService} />
                    }
                </div>
            </div>
        </div>
    );
};

export default VisualServiceEditor;
