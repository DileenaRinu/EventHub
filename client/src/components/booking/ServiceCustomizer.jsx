import React, { useState, useRef, useEffect } from 'react';
import ImageUpload from '../dashboard/ImageUpload'; // Import ImageUpload for Decor
import API_URL from '../../config';

// Styling to hide number input arrows (spinners)
const hideSpinButtonsStyle = `
    input[type=number]::-webkit-inner-spin-button, 
    input[type=number]::-webkit-outer-spin-button { 
        -webkit-appearance: none; 
        margin: 0; 
    }
    input[type=number] {
        -moz-appearance: textfield;
    }
`;

// Sub-component for Cake image upload
const CakeImageUploader = ({ userPhotos, setUserPhotos }) => {
    const [cakeFiles, setCakeFiles] = useState([]);
    const [cakePreviews, setCakePreviews] = useState(
        (userPhotos || []).map(p => (typeof p === 'string' ? p : ''))
    );
    const [cakeUploading, setCakeUploading] = useState(false);
    const cakeFileInputRef = useRef(null);

    const handleCakeFileChange = (e) => {
        if (e.target.files) {
            const files = Array.from(e.target.files);
            addCakeFiles(files);
        }
    };

    const addCakeFiles = async (files) => {
        setCakeUploading(true);
        const newPreviews = files.map(file => URL.createObjectURL(file));
        setCakePreviews(prev => [...prev, ...newPreviews]);
        setCakeFiles(prev => [...prev, ...files]);

        // Upload immediately
        try {
            const formData = new FormData();
            files.forEach(file => formData.append('images', file));

            const res = await fetch(`${API_URL}/api/upload`, { method: 'POST', body: formData });
            const data = await res.json();

            if (data.filePaths) {
                setUserPhotos(prev => [...(prev || []), ...data.filePaths]);
            }
        } catch (err) {
            console.error("Cake image upload failed", err);
            alert("Image upload failed. Please try again.");
        } finally {
            setCakeUploading(false);
        }
    };

    const removeCakeFile = (index) => {
        setCakePreviews(prev => prev.filter((_, i) => i !== index));
        setCakeFiles(prev => prev.filter((_, i) => i !== index));
        setUserPhotos(prev => (prev || []).filter((_, i) => i !== index));
    };

    return (
        <div>
            <div
                style={{
                    border: '2px dashed #ea580c',
                    borderRadius: '16px',
                    padding: '1.5rem',
                    textAlign: 'center',
                    background: '#fff7ed',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                }}
                onDragOver={e => { e.preventDefault(); e.currentTarget.style.background = '#ffedd5'; }}
                onDragLeave={e => { e.currentTarget.style.background = '#fff7ed'; }}
                onDrop={e => {
                    e.preventDefault();
                    e.currentTarget.style.background = '#fff7ed';
                    if (e.dataTransfer.files) {
                        addCakeFiles(Array.from(e.dataTransfer.files));
                    }
                }}
                onClick={() => cakeFileInputRef.current?.click()}
            >
                <input
                    type="file"
                    ref={cakeFileInputRef}
                    multiple
                    accept="image/*"
                    onChange={handleCakeFileChange}
                    style={{ display: 'none' }}
                />
                <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>📸</div>
                <h4 style={{ margin: '0 0 0.3rem 0', color: '#9a3412' }}>
                    {cakeUploading ? 'Uploading...' : 'Click to Upload or Drag & Drop'}
                </h4>
                <p style={{ color: '#c2410c', margin: 0, fontSize: '0.9rem' }}>
                    Upload reference images for your cake design (JPG, PNG)
                </p>
            </div>

            {/* Previews */}
            {cakePreviews.length > 0 && (
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '1rem' }}>
                    {cakePreviews.map((url, idx) => (
                        <div key={idx} style={{
                            position: 'relative', width: '90px', height: '90px',
                            borderRadius: '10px', overflow: 'hidden',
                            boxShadow: '0 3px 8px rgba(0,0,0,0.12)', border: '2px solid #fed7aa'
                        }}>
                            <img src={url} alt="Cake ref" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            <button
                                onClick={(e) => { e.stopPropagation(); removeCakeFile(idx); }}
                                style={{
                                    position: 'absolute', top: '3px', right: '3px',
                                    background: 'rgba(0,0,0,0.6)', color: 'white',
                                    border: 'none', borderRadius: '50%', width: '20px', height: '20px',
                                    cursor: 'pointer', display: 'flex', alignItems: 'center',
                                    justifyContent: 'center', fontSize: '12px'
                                }}
                            >×</button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

const ServiceCustomizer = ({ service, eventType, onAddToCart, initialData }) => {

    // Add the style tag to the document head on mount
    useEffect(() => {
        const styleTag = document.createElement('style');
        styleTag.innerHTML = hideSpinButtonsStyle;
        document.head.appendChild(styleTag);
        return () => document.head.removeChild(styleTag);
    }, []);

    const [note, setNote] = useState(initialData?.details?.note || '');
    const [guestCount, setGuestCount] = useState(initialData?.customization?.guestCount || 100); // Default for catering
    const [days, setDays] = useState(initialData?.customization?.days || 1); // Default for per-day services

    // Generic Options (Music, Dance, Effects)
    const genericOptions = service.customization?.options || service.customization?.styles || [];
    const [selectedOptions, setSelectedOptions] = useState(initialData?.customization?.options || []);

    const toggleOption = (opt) => {
        const name = typeof opt === 'object' ? opt.name : opt;
        if (selectedOptions.includes(name)) {
            setSelectedOptions(selectedOptions.filter(o => o !== name));
        } else {
            setSelectedOptions([...selectedOptions, name]);
        }
    };

    // Hoisted States for Conditional Blocks
    const [cuisine, setCuisine] = useState(initialData?.customization?.cuisine || null);
    const [selectedItems, setSelectedItems] = useState(initialData?.customization?.items || []);
    const [flavor, setFlavor] = useState(initialData?.customization?.flavor || '');
    const [weight, setWeight] = useState(initialData?.customization?.weight || '');
    const [emceeType, setEmceeType] = useState(initialData?.customization?.type || null);
    const [userPhotos, setUserPhotos] = useState(initialData?.customization?.photos || []);
    const [description, setDescription] = useState(initialData?.customization?.description || '');
    const [dessertQuantities, setDessertQuantities] = useState(initialData?.customization?.desserts || {});

    // Emcee specific
    const [selectedProfile, setSelectedProfile] = useState(initialData?.customization?.profile || null);

    // Decor specific
    const [selectedAddons, setSelectedAddons] = useState(initialData?.customization?.addons || []);
    const [referenceFiles, setReferenceFiles] = useState([]);
    const [previewUrls, setPreviewUrls] = useState([]);
    const [uploading, setUploading] = useState(false);

    // Music specific
    // (Consolidated with general selectedOptions)

    // Photography specific
    const [selectedEvents, setSelectedEvents] = useState(initialData?.customization?.selectedEvents || ['Marriage']);
    const [eventDetails, setEventDetails] = useState(initialData?.customization?.eventDetails || {});
    const [sessions, setSessions] = useState(initialData?.customization?.sessions || []);
    const [addons, setAddons] = useState(initialData?.customization?.addons || []);

    // Price and User states
    const [manualPrice, setManualPrice] = useState(
        initialData?.price && initialData.price !== 0
            ? initialData.price.toString()
            : ''
    );

    const user = JSON.parse(sessionStorage.getItem('user') || '{}');
    const isEmployee = user.role === 'employee' || user.role === 'admin';

    // Sync manual price when editing existing item
    useEffect(() => {
        if (initialData?.price !== undefined) {
            setManualPrice(initialData.price && initialData.price !== 0 ? initialData.price.toString() : '');
        }
    }, [initialData?.price]);

    const customizationRef = useRef(null);

    // Catering-specific state
    const [cuisineSelections, setCuisineSelections] = useState(
        initialData?.customization?.cuisineSelections || {}
    );
    const [activeCuisineTab, setActiveCuisineTab] = useState(null);
    const [tier, setTier] = useState(initialData?.customization?.tier || null);



    const handleDessertChange = (name, count) => {
        const newquantities = { ...dessertQuantities };
        if (count > 0) {
            newquantities[name] = Math.max(6, count);
        } else {
            delete newquantities[name];
        }
        setDessertQuantities(newquantities);
    };

    const toggleDessert = (name) => {
        if (dessertQuantities[name]) {
            const newquantities = { ...dessertQuantities };
            delete newquantities[name];
            setDessertQuantities(newquantities);
        } else {
            setDessertQuantities({ ...dessertQuantities, [name]: 6 });
        }
    };

    const containerStyle = {
        background: 'white',
        padding: '2rem',
        borderRadius: '16px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
        maxWidth: '900px',
        margin: '0 auto'
    };

    const headerStyle = {
        marginBottom: '1.5rem',
        color: '#1f2937',
        borderBottom: '2px solid #f3f4f6',
        paddingBottom: '1rem'
    };

    const labelStyle = {
        display: 'block',
        marginBottom: '0.5rem',
        fontWeight: '600',
        color: '#4b5563'
    };

    const inputStyle = {
        padding: '0.8rem',
        borderRadius: '8px',
        border: '1px solid #d1d5db',
        fontSize: '1rem',
        width: '100%',
        marginBottom: '1.5rem'
    };

    // Calculate Estimated Price
    const calculatePrice = (customization) => {
        let price = 0;
        if (service.pricingType === 'per-plate') {
            // Find price of selected cuisine
            const cuisineName = customization.cuisine;
            const cuisineObj = service.customization.cuisines?.find(c => c.name === cuisineName);
            if (cuisineObj) {
                price = cuisineObj.price * guestCount;
            }
        } else if (service.pricingType === 'per-day') {
            price = service.price * days;
        } else if (service.pricingType === 'fixed') {
            price = service.price;
        } else if (service.pricingType === 'variable') {
            // Base price
            price = service.price;
        }
        return price;
    };

    // CATERING LOGIC
    if (service.type === 'catering') {

        // Toggle a cuisine on/off
        const toggleCuisine = (cuisineName) => {
            setCuisineSelections(prev => {
                const next = { ...prev };
                if (next[cuisineName]) {
                    delete next[cuisineName];
                    if (activeCuisineTab === cuisineName) setActiveCuisineTab(null);
                } else {
                    next[cuisineName] = { tier: 'Standard', items: [], guestCount: guestCount || 50 };
                    setActiveCuisineTab(cuisineName);
                    // Scroll to customization section after state update
                    setTimeout(() => {
                        customizationRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }, 100);
                }
                return next;
            });
        };

        // Update a field for a specific cuisine
        const updateCuisine = (cuisineName, field, value) => {
            setCuisineSelections(prev => ({
                ...prev,
                [cuisineName]: { ...prev[cuisineName], [field]: value }
            }));
        };

        // Toggle an extra item for a specific cuisine
        const toggleItem = (cuisineName, item) => {
            const current = cuisineSelections[cuisineName]?.items || [];
            const next = current.includes(item)
                ? current.filter(i => i !== item)
                : [...current, item];
            updateCuisine(cuisineName, 'items', next);
        };

        // Calculate cost for one cuisine selection
        const calcCuisineCost = (cuisineName, sel) => {
            const cuisineObj = service.customization.cuisines?.find(c => c.name === cuisineName);
            if (!cuisineObj) return 0;

            let extraCost = 0;
            (sel.items || []).forEach(item => {
                // find the item's category to get its extra price
                Object.values(service.customization.categories || {}).forEach(cat => {
                    if (cat.items?.includes(item)) extraCost += (cat.extraPrice || 0);
                });
            });
            return (cuisineObj.price + extraCost) * (sel.guestCount || 0);
        };

        const selectedCuisineNames = Object.keys(cuisineSelections);
        const grandTotal = selectedCuisineNames.reduce(
            (sum, name) => sum + calcCuisineCost(name, cuisineSelections[name]),
            0
        );
        const allConfigured = selectedCuisineNames.length > 0 &&
            selectedCuisineNames.every(name => {
                const sel = cuisineSelections[name];
                return sel.tier && sel.guestCount > 0;
            });

        return (
            <div style={containerStyle}>
                <h2 style={headerStyle}>Customize Your Catering</h2>
                <p style={{ color: '#6b7280', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
                    Select one or more cuisine styles. Each comes with a fixed package of items and base rate.
                </p>

                {/* Cuisine Toggle Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                    {service.customization.cuisines?.map(c => {
                        const isSelected = !!cuisineSelections[c.name];
                        return (
                            <div
                                key={c.name}
                                onClick={() => toggleCuisine(c.name)}
                                style={{
                                    borderRadius: '14px', overflow: 'hidden', cursor: 'pointer',
                                    border: isSelected ? '2.5px solid #d35400' : '2px solid #e5e7eb',
                                    boxShadow: isSelected ? '0 4px 16px rgba(211,84,0,0.18)' : '0 2px 8px rgba(0,0,0,0.06)',
                                    transform: isSelected ? 'scale(1.03)' : 'scale(1)',
                                    transition: 'all 0.2s',
                                    position: 'relative'
                                }}
                            >
                                {isSelected && (
                                    <div style={{
                                        position: 'absolute', top: '8px', right: '8px', zIndex: 2,
                                        background: '#d35400', color: 'white', borderRadius: '50%',
                                        width: '24px', height: '24px', display: 'flex',
                                        alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 'bold'
                                    }}>✓</div>
                                )}
                                <div style={{ height: '100px', overflow: 'hidden' }}>
                                    <img src={c.image} alt={c.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                </div>
                                <div style={{ padding: '0.75rem', textAlign: 'center', background: isSelected ? '#fff7ed' : 'white' }}>
                                    <h4 style={{ margin: 0, fontSize: '0.95rem', color: isSelected ? '#d35400' : '#1f2937' }}>{c.name}</h4>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Accordions for each selected cuisine */}
                {selectedCuisineNames.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '2rem', background: '#f9fafb', borderRadius: '12px', color: '#9ca3af', border: '2px dashed #e5e7eb' }}>
                        👆 Select at least one cuisine style above to continue
                    </div>
                )}

                <div ref={customizationRef} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {selectedCuisineNames.map(cuisineName => {
                        const sel = cuisineSelections[cuisineName];
                        const cuisineObj = service.customization.cuisines?.find(c => c.name === cuisineName);
                        const isOpen = activeCuisineTab === cuisineName;
                        const cost = calcCuisineCost(cuisineName, sel);

                        return (
                            <div key={cuisineName} style={{ border: '1px solid #e5e7eb', borderRadius: '16px', overflow: 'hidden' }}>
                                {/* Accordion Header */}
                                <div
                                    onClick={() => setActiveCuisineTab(isOpen ? null : cuisineName)}
                                    style={{
                                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                        padding: '1rem 1.5rem', background: isOpen ? '#fff7ed' : '#f9fafb',
                                        cursor: 'pointer', borderBottom: isOpen ? '1px solid #fed7aa' : 'none',
                                        transition: 'background 0.2s'
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <span style={{ fontSize: '1.2rem' }}>🍽️</span>
                                        <div>
                                            <span style={{ fontWeight: '700', color: '#d35400', fontSize: '1.05rem' }}>{cuisineName}</span>
                                            {sel.guestCount && (
                                                <span style={{ marginLeft: '0.75rem', fontSize: '0.85rem', color: '#6b7280' }}>
                                                    {sel.guestCount} guests · ₹{cost.toLocaleString()}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <span style={{ color: '#10b981', fontSize: '0.9rem' }}>✓ Selected</span>
                                        <span style={{ color: '#6b7280', fontSize: '1.2rem' }}>{isOpen ? '▲' : '▼'}</span>
                                    </div>
                                </div>

                                {/* Accordion Body */}
                                {isOpen && (
                                    <div style={{ padding: '1.5rem', background: 'white' }}>

                                        {/* Guest Count for this cuisine */}
                                        <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                                            <label style={{ ...labelStyle, marginBottom: 0, whiteSpace: 'nowrap' }}>Guests for {cuisineName}:</label>
                                            <input
                                                type="number" min="1"
                                                value={sel.guestCount || ''}
                                                onChange={e => updateCuisine(cuisineName, 'guestCount', Math.max(1, Number(e.target.value)))}
                                                style={{ ...inputStyle, marginBottom: 0, width: '140px' }}
                                                placeholder="e.g. 100"
                                            />
                                        </div>

                                        {/* Fixed Items Display */}
                                        <div style={{ marginBottom: '1.5rem', padding: '1rem', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                            <h4 style={{ marginBottom: '0.75rem', fontSize: '0.95rem', color: '#111827' }}>Included in {cuisineName} Package:</h4>
                                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.5rem' }}>
                                                {cuisineObj.fixed_items?.map(item => (
                                                    <div key={item} style={{ fontSize: '0.85rem', color: '#4b5563', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                        <span style={{ color: '#10b981' }}>•</span> {item}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Extra Items */}
                                        {(() => {
                                            // Robustly find all categories that match this cuisine's prefix
                                            const prefixMap = {
                                                'Kerala Traditional Sadhya': 'kerala_',
                                                'Nasrani Sadhya': 'nas_',
                                                'North Indian': 'ni_',
                                                'Chinese': 'chi_'
                                            };
                                            const prefix = prefixMap[cuisineName];

                                            // Show categories that either match the prefix OR are explicitly mentioned
                                            const extraCategories = Object.keys(service.customization.categories || {}).filter(catKey => {
                                                const catDetails = service.customization.categories[catKey];
                                                const matchesPrefix = prefix && catKey.toLowerCase().startsWith(prefix);

                                                if (!matchesPrefix) return false;

                                                const available = catDetails?.items?.filter(item => !cuisineObj.fixed_items?.includes(item)) || [];
                                                return available.length > 0;
                                            });

                                            if (extraCategories.length === 0) return null;

                                            return (
                                                <div>
                                                    <h4 style={{ marginBottom: '1rem', color: '#374151' }}>Add Extra Dishes (Optional)</h4>
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                                        {extraCategories.map(catKey => {
                                                            const catDetails = service.customization.categories[catKey];
                                                            const availableItems = catDetails.items.filter(item => !cuisineObj.fixed_items?.includes(item));
                                                            return (
                                                                <div key={catKey}>
                                                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                                                        <h5 style={{ margin: 0, fontSize: '0.95rem', textTransform: 'capitalize', color: '#374151' }}>
                                                                            {catKey.replace(/^(kerala|nas|ni|chi)_/i, '').replace(/_/g, ' ')}
                                                                        </h5>
                                                                        <span style={{ fontSize: '0.8rem', color: '#ea580c', fontWeight: '600' }}>+₹{catDetails.extraPrice} each</span>
                                                                    </div>
                                                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.6rem' }}>
                                                                        {availableItems.map(item => {
                                                                            const checked = (sel.items || []).includes(item);
                                                                            return (
                                                                                <label key={item} style={{
                                                                                    display: 'flex', gap: '0.6rem', alignItems: 'center',
                                                                                    padding: '0.6rem 0.8rem', borderRadius: '8px',
                                                                                    background: checked ? '#fff7ed' : '#f9fafb',
                                                                                    border: checked ? '1.5px solid #d35400' : '1px solid #e5e7eb',
                                                                                    cursor: 'pointer', transition: 'all 0.15s'
                                                                                }}>
                                                                                    <input type="checkbox" checked={checked}
                                                                                        onChange={() => toggleItem(cuisineName, item)}
                                                                                        style={{ accentColor: '#d35400', width: '16px', height: '16px' }}
                                                                                    />
                                                                                    <span style={{ fontSize: '0.88rem', color: '#374151' }}>{item}</span>
                                                                                </label>
                                                                            );
                                                                        })}
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            );
                                        })()}

                                        {/* Per-cuisine cost summary */}
                                        {sel.tier && sel.guestCount > 0 && (
                                            <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#fff7ed', borderRadius: '10px', fontSize: '0.95rem', color: '#7c2d12' }}>
                                                {cuisineName} subtotal: <strong>₹{cost.toLocaleString()}</strong>
                                                <span style={{ color: '#6b7280', marginLeft: '0.5rem' }}>({sel.guestCount} guests)</span>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Grand Total + Add to Cart */}
                {selectedCuisineNames.length > 0 && (
                    <div style={{ marginTop: '2rem', borderTop: '2px solid #f3f4f6', paddingTop: '1.5rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', padding: '1.25rem', background: '#fff7ed', borderRadius: '12px', border: '1px solid #fed7aa' }}>
                            <div>
                                <div style={{ fontSize: '0.85rem', color: '#9a3412', fontWeight: '600', marginBottom: '0.25rem' }}>Catering Grand Total</div>
                                <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                                    {selectedCuisineNames.map(n => `${n} (${cuisineSelections[n].guestCount || 0} guests)`).join(' + ')}
                                </div>
                            </div>
                            <span style={{ fontSize: '2rem', fontWeight: 'bold', color: '#d35400' }}>₹{grandTotal.toLocaleString()}</span>
                        </div>

                        <button
                            onClick={() => onAddToCart({
                                service: service.title,
                                customization: {
                                    cuisineSelections,
                                    cuisines: selectedCuisineNames.join(', '),
                                    totalGuests: selectedCuisineNames.reduce((s, n) => s + (cuisineSelections[n].guestCount || 0), 0),
                                },
                                details: {
                                    note,
                                    breakdown: selectedCuisineNames.map(n => ({
                                        cuisine: n,
                                        tier: cuisineSelections[n].tier,
                                        guestCount: cuisineSelections[n].guestCount,
                                        extras: cuisineSelections[n].items,
                                        subtotal: calcCuisineCost(n, cuisineSelections[n])
                                    }))
                                },
                                price: grandTotal
                            })}
                            disabled={!allConfigured}
                            className="btn-action"
                            style={{
                                width: '100%', padding: '1rem',
                                background: allConfigured
                                    ? 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)'
                                    : '#e5e7eb',
                                color: allConfigured ? 'white' : '#9ca3af',
                                border: 'none', borderRadius: '12px', fontSize: '1.15rem',
                                fontWeight: 'bold', cursor: allConfigured ? 'pointer' : 'not-allowed',
                                boxShadow: allConfigured ? '0 8px 20px rgba(234,88,12,0.3)' : 'none',
                                transition: 'all 0.3s ease'
                            }}
                        >
                            {allConfigured
                                ? `Add ${selectedCuisineNames.length} Cuisine${selectedCuisineNames.length > 1 ? 's' : ''} to Cart — ₹${grandTotal.toLocaleString()}`
                                : 'Configure all selected cuisines to continue'}
                        </button>
                    </div>
                )}
            </div>
        );
    }

    // PHOTOGRAPHY LOGIC
    if (service.type === 'photography') {

        // Calculate days based on selected events for wedding, or use 'days' state for others
        const eventCount = selectedEvents.length;

        // Section 1: Event Type & Duration
        const eventTypes = ['Fixation', 'Engagement', 'Mehandi', 'Haldi', 'Sangeet', 'Madhuramvepp', 'Marriage'];

        const toggleSession = (sessionName) => {
            if (sessions.includes(sessionName)) setSessions(sessions.filter(s => s !== sessionName));
            else setSessions([...sessions, sessionName]);
        };

        const toggleAddon = (addonName) => {
            if (addons.includes(addonName)) {
                setAddons(addons.filter(a => a !== addonName));
            } else {
                setAddons([...addons, addonName]);
            }
        };

        // Price Calculation
        const baseDayRate = 15000;
        const isWedding = eventType?.toLowerCase() === 'wedding';
        const effectiveDays = isWedding ? eventCount : days;
        const daysCost = baseDayRate * effectiveDays;

        let sessionsCost = 0;
        if (isWedding) {
            service.customization?.sessions?.forEach(s => {
                if (sessions.includes(s.name)) sessionsCost += s.price;
            });
        }

        let addonsCost = 0;
        service.customization?.addons?.forEach(a => {
            if (addons.includes(a.name)) {
                if (a.type === 'per-day') addonsCost += (a.price * effectiveDays);
                else addonsCost += a.price;
            }
        });

        const totalCost = daysCost + sessionsCost + addonsCost;

        return (
            <div style={containerStyle}>
                <h2 style={headerStyle}>Customize Photography & Videography</h2>

                {/* Section 1: Event Type & Duration — Wedding vs Others */}
                {isWedding ? (
                    <div style={{ marginBottom: '2rem', padding: '1.5rem', background: '#f0f9ff', borderRadius: '12px', border: '1px solid #bae6fd' }}>
                        <h3 style={labelStyle}>1. Select Events</h3>
                        <p style={{ marginBottom: '1rem', color: '#64748b' }}>Select the wedding events you need coverage for (₹{baseDayRate.toLocaleString()} per event).</p>

                        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', alignItems: 'center' }}>
                            <select
                                value={selectedEvents[0] || ''}
                                onChange={(e) => setSelectedEvents([e.target.value])}
                                style={{
                                    padding: '0.8rem', borderRadius: '8px', border: '1px solid #cbd5e1',
                                    flex: 1, fontSize: '1rem', maxWidth: '300px'
                                }}
                            >
                                {eventTypes.map(type => (
                                    <option key={type} value={type}>{type}</option>
                                ))}
                            </select>
                        </div>

                        {selectedEvents.length > 0 ? (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem' }}>
                                {selectedEvents.map(event => (
                                    <div key={event} style={{
                                        background: 'white', border: '1px solid #e0f2fe', borderRadius: '30px',
                                        padding: '0.5rem 1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem',
                                        fontWeight: '500', color: '#0369a1', boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                                    }}>
                                        Selected: {event}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p style={{ fontStyle: 'italic', color: '#94a3b8' }}>No event selected.</p>
                        )}

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', borderTop: '1px dashed #bae6fd', paddingTop: '1rem' }}>
                            <div>
                                <p style={{ margin: 0, color: '#0284c7', fontSize: '1.1rem' }}>
                                    Coverage Count: <strong>{eventCount} Event{eventCount !== 1 ? 's' : ''}</strong>
                                </p>
                                <p style={{ margin: '0.3rem 0 0', color: '#64748b', fontSize: '0.9rem' }}>
                                    Rate: ₹{baseDayRate.toLocaleString()} per event
                                </p>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold', color: '#0369a1' }}>
                                    ₹{daysCost.toLocaleString()}
                                </p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div style={{ marginBottom: '2rem', padding: '1.5rem', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                        <h3 style={labelStyle}>1. Service Duration</h3>
                        <p style={{ marginBottom: '1rem', color: '#64748b' }}>Enter the number of days you need coverage for.</p>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <input
                                    type="number"
                                    min="1"
                                    value={days}
                                    onChange={(e) => setDays(Math.max(1, parseInt(e.target.value) || 1))}
                                    style={{
                                        width: '80px', padding: '0.8rem', borderRadius: '8px',
                                        border: '1px solid #cbd5e1', fontSize: '1.1rem', fontWeight: '600'
                                    }}
                                />
                                <span style={{ color: '#64748b', fontSize: '1.1rem' }}>Day(s) x ₹{baseDayRate.toLocaleString()}</span>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold', color: '#0369a1' }}>
                                    ₹{daysCost.toLocaleString()}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Section 2: Special Sessions — Wedding only */}
                {isWedding && service.customization?.sessions?.length > 0 && (
                    <div style={{ marginBottom: '2rem' }}>
                        <h3 style={labelStyle}>2. Optional Sessions (Fixed Price)</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
                            {service.customization.sessions.map(session => (
                                <div key={session.name}
                                    onClick={() => toggleSession(session.name)}
                                    style={{
                                        border: sessions.includes(session.name) ? '2px solid #0284c7' : '1px solid #e5e7eb',
                                        borderRadius: '12px', padding: '1rem', cursor: 'pointer',
                                        background: sessions.includes(session.name) ? '#f0f9ff' : 'white',
                                        transition: 'all 0.2s', position: 'relative'
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                        <h4 style={{ margin: 0, fontSize: '1rem' }}>{session.name}</h4>
                                        {sessions.includes(session.name) && <span style={{ color: '#0284c7' }}>✓</span>}
                                    </div>
                                    <p style={{ margin: 0, fontSize: '0.9rem', color: '#64748b' }}>{session.description}</p>
                                    <p style={{ marginTop: '0.5rem', fontWeight: 'bold', color: '#0369a1' }}>₹{session.price.toLocaleString()}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Section 3: Add-ons — Available for all events */}
                {service.customization?.addons?.length > 0 && (
                    <div style={{ marginBottom: '2rem' }}>
                        <h3 style={labelStyle}>{isWedding ? '3. Add-ons & Upgrades' : '1. Add-ons & Upgrades'}</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
                            {service.customization.addons.map(addon => (
                                <div key={addon.name}
                                    onClick={() => toggleAddon(addon.name)}
                                    style={{
                                        border: addons.includes(addon.name) ? '2px solid #0284c7' : '1px solid #e5e7eb',
                                        borderRadius: '12px', padding: '1rem', cursor: 'pointer',
                                        background: addons.includes(addon.name) ? '#f0f9ff' : 'white',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                        <h4 style={{ margin: 0, fontSize: '1rem' }}>{addon.name}</h4>
                                        {addons.includes(addon.name) && <span style={{ color: '#0284c7' }}>✓</span>}
                                    </div>
                                    <p style={{ margin: 0, fontSize: '0.9rem', color: '#64748b' }}>{addon.description}</p>
                                    <div style={{ marginTop: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ fontWeight: 'bold', color: '#0369a1' }}>₹{addon.price.toLocaleString()}</span>
                                        <span style={{ fontSize: '0.8rem', padding: '2px 8px', background: '#e0f2fe', color: '#0284c7', borderRadius: '10px' }}>
                                            {addon.type === 'per-day' ? 'Per Day' : 'Fixed'}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div style={{ marginTop: '2rem', borderTop: '1px solid #f3f4f6', paddingTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <p style={{ margin: 0, color: '#64748b' }}>Total Estimated Cost</p>
                        <h2 style={{ margin: 0, color: '#0284c7' }}>₹{totalCost.toLocaleString()}</h2>
                    </div>
                    <button onClick={() => onAddToCart({
                        service: service.title,
                        customization: { days: effectiveDays, selectedEvents: isWedding ? selectedEvents : [], eventDetails: isWedding ? eventDetails : {}, sessions: isWedding ? sessions : [], addons },
                        details: { note },
                        price: totalCost
                    })} className="btn-action"
                        style={{
                            padding: '1rem 2rem',
                            background: 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '12px',
                            fontSize: '1.2rem',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            boxShadow: '0 8px 20px rgba(2, 132, 199, 0.3)',
                            transition: 'all 0.3s ease'
                        }}
                    >
                        Add to Cart
                    </button>
                </div>
            </div>
        );
    }

    // CAKE LOGIC
    if (service.type === 'cake') {

        // Price Calculation
        const selectedFlavorObj = service.customization.flavors?.find(f => f.name === flavor);
        const flavorPricePerKg = selectedFlavorObj?.price || 0;
        const weightValue = weight ? parseInt(weight) : 0;

        const cakePrice = flavorPricePerKg * weightValue;

        const dessertDetails = service.customization.desserts
            ?.filter(d => dessertQuantities[d.name])
            .map(d => {
                let unitPrice = d.price;
                let quantity = dessertQuantities[d.name];
                if (d.unit === 'per dozen') unitPrice = d.price / 12;
                return { name: d.name, quantity, rate: unitPrice, subtotal: unitPrice * quantity };
            }) || [];

        const totalDessertsPrice = dessertDetails.reduce((sum, d) => sum + d.subtotal, 0);
        const totalCakePrice = cakePrice + totalDessertsPrice;
        const isValid = (flavor && weight) || Object.keys(dessertQuantities).length > 0;

        return (
            <div style={containerStyle}>
                <h2 style={headerStyle}>Design Your Cake & Desserts</h2>

                {/* Cake Flavor & Weight */}
                <div style={{ marginBottom: '2.5rem' }}>
                    <h3 style={labelStyle}>1. Select Cake Flavor</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1.5rem' }}>
                        {service.customization.flavors?.map(f => {
                            return (
                                <div key={f.name}
                                    onClick={() => setFlavor(f.name)}
                                    style={{
                                        borderRadius: '16px', overflow: 'hidden',
                                        border: flavor === f.name ? '3px solid #ea580c' : '1px solid #e5e7eb',
                                        cursor: 'pointer', transition: 'all 0.2s',
                                        transform: flavor === f.name ? 'scale(1.05)' : 'scale(1)',
                                        boxShadow: flavor === f.name ? '0 10px 20px rgba(0,0,0,0.1)' : 'none',
                                        position: 'relative'
                                    }}>
                                    <div style={{ height: '120px', overflow: 'hidden' }}>
                                        <img src={f.image} alt={f.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    </div>
                                    <div style={{ padding: '1rem', textAlign: 'center', background: flavor === f.name ? '#fff7ed' : 'white' }}>
                                        <span style={{ fontWeight: '600', fontSize: '0.95rem', color: flavor === f.name ? '#ea580c' : '#374151' }}>{f.name}</span>
                                        <span style={{ display: 'block', fontSize: '0.8rem', color: '#ea580c' }}>₹{(f.price || 0).toLocaleString()}/kg</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div style={{ marginBottom: '2.5rem' }}>
                    <h3 style={labelStyle}>2. Select Cake Weight</h3>
                    <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                        {service.customization.weights?.map(w => (
                            <button key={w} onClick={() => setWeight(w)}
                                style={{
                                    width: '80px', height: '80px', borderRadius: '50%',
                                    border: weight === w ? 'none' : '1px solid #e5e7eb',
                                    background: weight === w ? 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)' : 'white',
                                    color: weight === w ? 'white' : '#4b5563',
                                    cursor: 'pointer', fontWeight: 'bold', fontSize: '1.1rem',
                                    boxShadow: weight === w ? '0 4px 15px rgba(234, 88, 12, 0.4)' : '0 2px 5px rgba(0,0,0,0.05)',
                                    transition: 'all 0.2s',
                                    transform: weight === w ? 'scale(1.1)' : 'scale(1)'
                                }}>
                                {w}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Additional Desserts */}
                <div style={{ marginBottom: '2.5rem', borderTop: '2px solid #f3f4f6', paddingTop: '2rem' }}>
                    <h3 style={labelStyle}>3. Add Desserts (Optional)</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1.5rem' }}>
                        {service.customization.desserts?.map(d => {
                            const isSelected = !!dessertQuantities[d.name];
                            return (
                                <div key={d.name} style={{
                                    border: isSelected ? '2px solid #ea580c' : '1px solid #e5e7eb',
                                    borderRadius: '12px', overflow: 'hidden', background: 'white',
                                    boxShadow: isSelected ? '0 4px 12px rgba(234, 88, 12, 0.15)' : 'none',
                                    transition: 'all 0.2s'
                                }}>
                                    <div onClick={() => toggleDessert(d.name)} style={{ height: '120px', cursor: 'pointer', position: 'relative' }}>
                                        <img src={d.image} alt={d.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => e.target.src = '/images/placeholder.jpg'} />
                                        {isSelected && <div style={{ position: 'absolute', top: 5, right: 5, background: '#ea580c', color: 'white', borderRadius: '50%', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 5px rgba(0,0,0,0.2)' }}>✓</div>}
                                    </div>
                                    <div style={{ padding: '1rem' }}>
                                        <div onClick={() => toggleDessert(d.name)} style={{ fontWeight: '600', marginBottom: '0.2rem', cursor: 'pointer' }}>{d.name}</div>
                                        <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.5rem' }}>₹{d.price} {d.unit}</div>

                                        {isSelected ? (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <small>Count:</small>
                                                <input
                                                    type="number"
                                                    min="6"
                                                    value={dessertQuantities[d.name]}
                                                    onChange={(e) => handleDessertChange(d.name, parseInt(e.target.value))}
                                                    style={{ width: '60px', padding: '0.2rem', borderRadius: '4px', border: '1px solid #ddd' }}
                                                />
                                            </div>
                                        ) : (
                                            <button onClick={() => toggleDessert(d.name)} style={{ width: '100%', padding: '0.4rem', background: '#fff7ed', color: '#ea580c', border: '1px solid #ffedd5', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}>Add +</button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Price Breakdown */}
                {isValid && (
                    <div style={{ marginBottom: '2rem', padding: '1.25rem', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                        <h3 style={{ ...labelStyle, fontSize: '1rem', color: '#1f2937' }}>Price Breakdown</h3>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {/* Base Cake */}
                            {flavor && weight && (
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem' }}>
                                    <span>
                                        <strong>{flavor} Cake</strong> ({weight})
                                        <br />
                                        <small style={{ color: '#64748b' }}>Rate: ₹{flavorPricePerKg.toLocaleString()}/kg × {weightValue}kg</small>
                                    </span>
                                    <span style={{ fontWeight: '600' }}>₹{cakePrice.toLocaleString()}</span>
                                </div>
                            )}

                            {/* Desserts */}
                            {dessertDetails.map(d => (
                                <div key={d.name} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem', borderTop: '1px solid #f1f5f9', paddingTop: '0.5rem' }}>
                                    <span>
                                        <strong>{d.name}</strong>
                                        <br />
                                        <small style={{ color: '#64748b' }}>{d.quantity} pcs × ₹{d.rate.toLocaleString()}/pc</small>
                                    </span>
                                    <span style={{ fontWeight: '600' }}>₹{d.subtotal.toLocaleString()}</span>
                                </div>
                            ))}

                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', borderTop: '2px solid #e2e8f0', paddingTop: '0.8rem', fontSize: '1.1rem', fontWeight: 'bold', color: '#ea580c' }}>
                                <span>Grand Total</span>
                                <span>₹{totalCakePrice.toLocaleString()}</span>
                            </div>
                        </div>
                    </div>
                )}

                {/* Photos & Note */}
                <div style={{ marginBottom: '2rem' }}>
                    <h3 style={labelStyle}>4. Custom Design (Optional)</h3>
                    <p style={{ color: '#6b7280', marginBottom: '1rem', fontSize: '0.95rem' }}>
                        Upload reference images for your cake design, or describe what you want below.
                    </p>

                    {/* Image Upload Area */}
                    <CakeImageUploader
                        userPhotos={userPhotos}
                        setUserPhotos={setUserPhotos}
                    />

                    <textarea
                        placeholder="Any special writing on the cake? (e.g. 'Happy Birthday Don') or design instructions..."
                        value={note} onChange={e => setNote(e.target.value)}
                        style={{ width: '100%', padding: '1rem', borderRadius: '12px', border: '1px solid #ddd', minHeight: '100px', fontSize: '1rem', marginTop: '1rem' }}
                    />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f9fafb', padding: '1.5rem', borderRadius: '12px', marginTop: '1rem' }}>
                    <div>
                        <p style={{ margin: 0, color: '#6b7280' }}>Total Estimated Cost</p>
                        <h2 style={{ margin: 0, color: '#ea580c', fontSize: '2rem' }}>₹{totalCakePrice.toLocaleString()}</h2>
                    </div>
                    <button onClick={() => onAddToCart({
                        service: service.title,
                        customization: { flavor, weight, desserts: dessertQuantities, photos: userPhotos },
                        details: { note },
                        price: totalCakePrice
                    })}
                        className="btn-action"
                        disabled={!isValid}
                        style={{
                            padding: '1rem 2rem',
                            background: isValid ? 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)' : '#e5e7eb',
                            color: isValid ? 'white' : '#9ca3af',
                            border: 'none', borderRadius: '12px', fontSize: '1.2rem',
                            fontWeight: 'bold',
                            cursor: isValid ? 'pointer' : 'not-allowed',
                            boxShadow: isValid ? '0 8px 20px rgba(234, 88, 12, 0.3)' : 'none'
                        }}
                    >
                        Add Cake to Cart
                    </button>
                </div>
            </div>
        );
    }
    // EMCEE LOGIC
    if (service.type?.toLowerCase() === 'emcee') {
        // Handle both 'tiers' (from seed) and 'types' (from generic data)

        // Prefer 'tiers' as they have pricing
        const options = service.customization.tiers || service.customization.types || service.customization.profiles || [];

        return (
            <div style={containerStyle}>
                <h2 style={headerStyle}>Choose Your Host Category</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                    {options.map(p => {
                        // Normalize properties
                        const title = p.label || p.type || p.name || 'Standard Emcee';
                        const desc = p.description || p.specialty || 'Professional event host';
                        const price = p.price || 0;
                        const id = p.id || p.type || p.name;

                        return (
                            <div key={id} onClick={() => setSelectedProfile({ ...p, type: title })}
                                style={{
                                    border: selectedProfile?.type === title ? '2px solid #ea580c' : '1px solid #e5e7eb',
                                    borderRadius: '16px', padding: '1.5rem', cursor: 'pointer',
                                    background: selectedProfile?.type === title ? '#fff7ed' : 'white',
                                    transition: 'all 0.3s', boxShadow: selectedProfile?.type === title ? '0 8px 20px rgba(234, 88, 12, 0.15)' : 'none'
                                }}>
                                <h3 style={{ margin: '0 0 0.5rem 0', color: '#1f2937' }}>{title}</h3>
                                <p style={{ color: '#6b7280', fontSize: '0.95rem', marginBottom: '1rem' }}>{desc}</p>
                                <span style={{ fontSize: '1rem', fontWeight: 'bold', color: '#ea580c', background: '#ffedd5', padding: '0.3rem 0.8rem', borderRadius: '20px' }}>
                                    Price on Request
                                </span>
                            </div>
                        );
                    })}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f9fafb', padding: '1.5rem', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
                    <div>
                        {isEmployee ? (
                            <div style={{ display: 'flex', gap: '2rem' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                    <label style={{ fontSize: '0.85rem', color: '#6b7280', fontWeight: '600' }}>Confirm Rate (₹)</label>
                                    <input
                                        type="number"
                                        value={manualPrice}
                                        onChange={(e) => {
                                            const val = e.target.value.replace(/^0+/, '');
                                            setManualPrice(val);
                                        }}
                                        placeholder="Enter price..."
                                        style={{
                                            padding: '0.6rem',
                                            borderRadius: '8px',
                                            border: '2px solid #ea580c',
                                            fontSize: '1.1rem',
                                            fontWeight: 'bold',
                                            color: '#ea580c',
                                            width: '140px',
                                            outline: 'none'
                                        }}
                                    />
                                </div>
                            </div>
                        ) : (
                            <>
                                <p style={{ margin: 0, color: '#6b7280', fontSize: '0.9rem' }}>Estimated Cost</p>
                                <h2 style={{ margin: 0, color: '#ea580c', fontSize: '1.2rem' }}>Quote to be provided</h2>
                            </>
                        )}
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <button onClick={() => onAddToCart({
                            service: service.title,
                            customization: { profile: selectedProfile?.type },
                            details: { note },
                            price: isEmployee ? Number(manualPrice || 0) : 0
                        })}
                            className="btn-action"
                            disabled={!selectedProfile}
                            style={{
                                padding: '1rem 2rem',
                                background: selectedProfile ? 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)' : '#e5e7eb',
                                color: selectedProfile ? 'white' : '#9ca3af',
                                border: 'none', borderRadius: '12px', fontSize: '1.2rem',
                                fontWeight: 'bold', cursor: selectedProfile ? 'pointer' : 'not-allowed',
                                boxShadow: selectedProfile ? '0 8px 20px rgba(234, 88, 12, 0.3)' : 'none'
                            }}
                        >
                            Add to Cart
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // DECOR LOGIC
    if (service.type === 'decor') {
        const addonsList = service.customization.addons || [];


        const toggleAddon = (addon) => {
            if (selectedAddons.find(a => a.name === addon.name)) {
                setSelectedAddons(selectedAddons.filter(a => a.name !== addon.name));
            } else {
                setSelectedAddons([...selectedAddons, addon]);
            }
        };

        const handleFileChange = (e) => {
            if (e.target.files) {
                const files = Array.from(e.target.files);
                setReferenceFiles(prev => [...prev, ...files]);

                // Create preview URLs
                const newPreviews = files.map(file => URL.createObjectURL(file));
                setPreviewUrls(prev => [...prev, ...newPreviews]);
            }
        };

        const removeFile = (index) => {
            setReferenceFiles(prev => prev.filter((_, i) => i !== index));
            setPreviewUrls(prev => prev.filter((_, i) => i !== index));
        };

        const handleAddToCartCustom = async () => {
            setUploading(true);
            let uploadedPaths = [];

            try {
                if (referenceFiles.length > 0) {
                    const formData = new FormData();
                    referenceFiles.forEach(file => {
                        formData.append('images', file);
                    });

                    const res = await fetch(`${API_URL}/api/upload`, { method: 'POST', body: formData });
                    const data = await res.json();

                    if (data.filePaths) {
                        uploadedPaths = data.filePaths;
                    } else {
                        throw new Error('Upload failed');
                    }
                }
            } catch (err) {
                console.error("Upload failed", err);
                alert("Image upload failed. Please try again or skip uploading.");
                setUploading(false);
                return;
            }

            const addonsCost = selectedAddons.reduce((acc, curr) => acc + curr.price, 0);

            // Base price is 0 (Quote Based), Total is Addons Cost

            onAddToCart({
                service: service.title,
                customization: {
                    addons: selectedAddons,
                    referencePhotos: uploadedPaths,
                    baseDecorType: 'Custom (Quote Based)'
                },
                details: { note },
                price: addonsCost // Only charge for fixed-price add-ons
            });
            setUploading(false);
        };

        return (
            <div style={containerStyle}>
                <h2 style={headerStyle}>Custom Decor & Effects</h2>
                <p style={{ textAlign: 'center', color: '#6b7280', marginBottom: '2rem' }}>
                    Upload your inspiration and choose additional effects. Our team will provide a quote for the main decor based on your photos.
                </p>

                {/* 1. Photo Upload */}
                <div style={{ marginBottom: '2.5rem' }}>
                    <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: '#4b5563', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ background: '#ec4899', color: 'white', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem' }}>1</span>
                        Upload Reference Photos
                    </h3>

                    <div
                        style={{
                            border: '2px dashed #ec4899',
                            borderRadius: '16px',
                            padding: '2rem',
                            textAlign: 'center',
                            background: '#fdf2f8',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                        }}
                        onDragOver={e => { e.preventDefault(); e.currentTarget.style.background = '#fce7f3'; }}
                        onDragLeave={e => { e.currentTarget.style.background = '#fdf2f8'; }}
                        onDrop={e => {
                            e.preventDefault();
                            e.currentTarget.style.background = '#fdf2f8';
                            if (e.dataTransfer.files) {
                                const files = Array.from(e.dataTransfer.files);
                                setReferenceFiles(prev => [...prev, ...files]);
                                const newPreviews = files.map(file => URL.createObjectURL(file));
                                setPreviewUrls(prev => [...prev, ...newPreviews]);
                            }
                        }}
                    >
                        <input
                            type="file"
                            id="file-upload"
                            multiple
                            accept="image/*,.pdf"
                            onChange={handleFileChange}
                            style={{ display: 'none' }}
                        />
                        <label htmlFor="file-upload" style={{ cursor: 'pointer', display: 'block' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📂</div>
                            <h4 style={{ margin: '0 0 0.5rem 0', color: '#831843' }}>Click to Upload or Drag & Drop</h4>
                            <p style={{ color: '#9d174d', margin: 0 }}>Images (JPG, PNG) or PDF supported</p>
                        </label>
                    </div>

                    {/* Previews */}
                    {previewUrls.length > 0 && (
                        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '1.5rem' }}>
                            {previewUrls.map((url, idx) => (
                                <div key={idx} style={{ position: 'relative', width: '100px', height: '100px', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
                                    <img src={url} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    <button
                                        onClick={() => removeFile(idx)}
                                        style={{
                                            position: 'absolute', top: '4px', right: '4px',
                                            background: 'rgba(0,0,0,0.6)', color: 'white',
                                            border: 'none', borderRadius: '50%', width: '20px', height: '20px',
                                            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontSize: '12px'
                                        }}
                                    >×</button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* 2. Add-ons */}
                <div style={{ marginBottom: '2rem' }}>
                    <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: '#4b5563', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ background: '#ec4899', color: 'white', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem' }}>2</span>
                        Select Add-ons (Optional)
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                        {addonsList.map(addon => {
                            const isSelected = selectedAddons.find(a => a.name === addon.name);
                            return (
                                <div key={addon.name} onClick={() => toggleAddon(addon)}
                                    style={{
                                        border: isSelected ? '2px solid #ec4899' : '1px solid #e5e7eb',
                                        borderRadius: '12px', padding: '1rem', cursor: 'pointer',
                                        background: isSelected ? '#fdf2f8' : 'white',
                                        display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                                        transition: 'all 0.2s',
                                        transform: isSelected ? 'translateY(-2px)' : 'none',
                                        boxShadow: isSelected ? '0 4px 12px rgba(236, 72, 153, 0.2)' : 'none'
                                    }}>
                                    <div>
                                        <h5 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem', color: '#374151' }}>{addon.name}</h5>
                                        <p style={{ fontSize: '0.8rem', color: '#6b7280', margin: 0 }}>{addon.description}</p>
                                    </div>
                                    <div style={{ marginTop: '0.8rem', fontWeight: 'bold', color: '#db2777', textAlign: 'right' }}>
                                        + ₹{addon.price.toLocaleString()}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Total & Action */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fdf2f8', padding: '1.5rem', borderRadius: '12px', border: '1px solid #fbcfe8' }}>
                    <div>
                        <p style={{ margin: 0, color: '#831843', fontSize: '0.9rem' }}>Estimated Cost (Add-ons only)</p>
                        <h2 style={{ margin: 0, color: '#db2777', fontSize: '2rem' }}>
                            ₹{selectedAddons.reduce((acc, curr) => acc + curr.price, 0).toLocaleString()}
                        </h2>
                        <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: '#db2777', fontStyle: 'italic' }}>
                            * Base decor price will be quoted after review
                        </p>
                    </div>
                    <button onClick={handleAddToCartCustom} disabled={uploading}
                        className="btn-action"
                        style={{
                            padding: '1rem 2rem',
                            background: uploading ? '#d1d5db' : 'linear-gradient(135deg, #f472b6 0%, #db2777 100%)',
                            color: 'white', border: 'none', borderRadius: '12px', fontSize: '1.2rem',
                            fontWeight: 'bold', cursor: uploading ? 'wait' : 'pointer',
                            boxShadow: '0 8px 20px rgba(219, 39, 119, 0.3)',
                            opacity: uploading ? 0.7 : 1
                        }}
                    >
                        {uploading ? 'Uploading Files...' : 'Add to Cart'}
                    </button>
                </div>
            </div>
        );
    }

    // MUSIC LOGIC
    if (service.type === 'music') {
        const toggleOption = (option) => {

            const exists = selectedOptions.find(o => o.name === option.name);
            if (exists) {
                setSelectedOptions(selectedOptions.filter(o => o.name !== option.name));
            } else {
                setSelectedOptions([...selectedOptions, option]);
            }
        };

        const totalMusicPrice = selectedOptions.reduce((acc, curr) => acc + curr.price, 0) * days;

        return (
            <div style={containerStyle}>
                <h2 style={headerStyle}>Customize {service.title}</h2>
                <p style={{ textAlign: 'center', color: '#6b7280', marginBottom: '2rem' }}>
                    Select your entertainment for the event. Prices are per day.
                </p>

                <div style={{ marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem', background: '#f0f9ff', padding: '1rem', borderRadius: '12px' }}>
                        <label style={{ ...labelStyle, marginBottom: 0 }}>Number of Days:</label>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <button onClick={() => setDays(Math.max(1, days - 1))} style={{ width: '40px', height: '40px', borderRadius: '50%', border: '1px solid #bae6fd', background: 'white', cursor: 'pointer', fontSize: '1.2rem', color: '#0284c7' }}>-</button>
                            <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#0369a1', minWidth: '30px', textAlign: 'center' }}>{days}</span>
                            <button onClick={() => setDays(days + 1)} style={{ width: '40px', height: '40px', borderRadius: '50%', border: '1px solid #bae6fd', background: 'white', cursor: 'pointer', fontSize: '1.2rem', color: '#0284c7' }}>+</button>
                        </div>
                    </div>

                    <h3 style={labelStyle}>Select Entertainment Options</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
                        {service.customization.options?.map(option => {
                            const isSelected = selectedOptions.find(o => o.name === option.name);
                            return (
                                <div key={option.name} onClick={() => toggleOption(option)}
                                    style={{
                                        border: isSelected ? '2px solid #0284c7' : '1px solid #e5e7eb',
                                        borderRadius: '16px', padding: '0', cursor: 'pointer',
                                        background: isSelected ? '#f0f9ff' : 'white',
                                        transition: 'all 0.2s', overflow: 'hidden',
                                        boxShadow: isSelected ? '0 10px 20px rgba(2, 132, 199, 0.15)' : 'none',
                                        transform: isSelected ? 'translateY(-4px)' : 'none'
                                    }}>
                                    <div style={{ height: '140px', overflow: 'hidden', position: 'relative' }}>
                                        <img src={option.image || '/images/gathering.jpg'} alt={option.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        {isSelected && <div style={{ position: 'absolute', inset: 0, background: 'rgba(2, 132, 199, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <span style={{ fontSize: '3rem', color: 'white', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' }}>✓</span>
                                        </div>}
                                    </div>
                                    <div style={{ padding: '1.2rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.5rem' }}>
                                            <h4 style={{ margin: 0, fontSize: '1.1rem', color: '#1e293b' }}>{option.name}</h4>
                                            <span style={{ background: '#e0f2fe', color: '#0284c7', fontSize: '0.8rem', padding: '2px 8px', borderRadius: '10px', fontWeight: '500' }}>Per Day</span>
                                        </div>
                                        <p style={{ margin: 0, fontSize: '0.9rem', color: '#64748b', marginBottom: '1rem' }}>{option.description}</p>
                                        <div style={{ fontWeight: 'bold', color: '#0369a1', fontSize: '1.1rem' }}>
                                            ₹{option.price.toLocaleString()}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f9fafb', padding: '1.5rem', borderRadius: '12px', borderTop: '1px solid #e5e7eb' }}>
                    <div>
                        <p style={{ margin: 0, color: '#6b7280' }}>Total Estimated Cost ({days} Day{days > 1 ? 's' : ''})</p>
                        <h2 style={{ margin: 0, color: '#0284c7', fontSize: '2rem' }}>₹{totalMusicPrice.toLocaleString()}</h2>
                    </div>
                    <button onClick={() => onAddToCart({
                        service: service.title,
                        customization: { options: selectedOptions, days },
                        details: { note },
                        price: totalMusicPrice
                    })} className="btn-action"
                        disabled={selectedOptions.length === 0}
                        style={{
                            padding: '1rem 2rem',
                            background: selectedOptions.length > 0 ? 'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)' : '#cbd5e1',
                            color: 'white', border: 'none', borderRadius: '12px', fontSize: '1.2rem',
                            fontWeight: 'bold', cursor: selectedOptions.length > 0 ? 'pointer' : 'not-allowed',
                            boxShadow: selectedOptions.length > 0 ? '0 8px 20px rgba(2, 132, 199, 0.3)' : 'none'
                        }}
                    >
                        Add to Cart
                    </button>
                </div>
            </div>
        );
    }

    return <div>Service type not recognized.</div>;
};

export default ServiceCustomizer;
