import React, { useState } from 'react';

const RecursivePropertyEditor = ({ data, onChange, level = 0 }) => {
    if (data === null || data === undefined) return null;

    const type = Array.isArray(data) ? 'array' : typeof data;

    const handleUpdate = (key, value) => {
        if (type === 'array') {
            const newData = [...data];
            newData[key] = value;
            onChange(newData);
        } else if (type === 'object') {
            onChange({ ...data, [key]: value });
        }
    };

    const handleDelete = (key) => {
        if (type === 'array') {
            const newData = data.filter((_, index) => index !== key);
            onChange(newData);
        } else if (type === 'object') {
            const newData = { ...data };
            delete newData[key];
            onChange(newData);
        }
    };

    const handleAdd = () => {
        if (type === 'array') {
            // Predict type based on existing items or default to string
            const newItem = data.length > 0 ? (typeof data[0] === 'object' ? {} : "") : "";
            onChange([...data, newItem]);
        } else if (type === 'object') {
            const key = prompt("Enter new property name:");
            if (key && !data.hasOwnProperty(key)) {
                onChange({ ...data, [key]: "" });
            }
        }
    };

    const containerStyle = {
        marginLeft: `${level * 10}px`,
        padding: '10px',
        borderLeft: '2px solid #e5e7eb',
        marginTop: '5px'
    };

    if (type === 'object' || type === 'array') {
        return (
            <div style={containerStyle}>
                {Object.entries(data).map(([key, value]) => (
                    <div key={key} style={{ marginBottom: '10px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '5px' }}>
                            <strong style={{ color: '#4b5563' }}>
                                {type === 'array' ? `#${Number(key) + 1}` : key}:
                            </strong>
                            <button
                                type="button"
                                onClick={() => handleDelete(type === 'array' ? Number(key) : key)}
                                style={{ color: 'red', border: 'none', background: 'none', cursor: 'pointer', fontSize: '0.8rem' }}
                            >
                                🗑️
                            </button>
                        </div>
                        <RecursivePropertyEditor
                            data={value}
                            onChange={(val) => handleUpdate(key, val)}
                            level={level + 1}
                        />
                    </div>
                ))}
                <button
                    type="button"
                    onClick={handleAdd}
                    style={{ background: '#eff6ff', color: '#3b82f6', border: '1px dashed #3b82f6', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.9rem', marginTop: '5px' }}
                >
                    + Add {type === 'array' ? 'Item' : 'Property'}
                </button>
            </div>
        );
    }

    // Simple types (string, number, boolean)
    return (
        <input
            type="text"
            value={data}
            onChange={(e) => onChange(e.target.value)}
            style={{
                width: '100%',
                padding: '5px',
                border: '1px solid #d1d5db',
                borderRadius: '4px'
            }}
        />
    );
};

const ServiceEditor = ({ service, onSave, onCancel }) => {
    const [editedService, setEditedService] = useState(service);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(editedService);
    };

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center',
            alignItems: 'center', zIndex: 10000
        }}>
            <div style={{ background: 'white', padding: '2rem', borderRadius: '12px', maxWidth: '800px', width: '90%', maxHeight: '90vh', overflowY: 'auto' }}>
                <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid #eee', paddingBottom: '1rem' }}>Edit Service: {editedService.title}</h3>

                <form onSubmit={handleSubmit}>
                    {/* Basic Fields */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Title</label>
                            <input
                                type="text"
                                value={editedService.title}
                                onChange={e => setEditedService({ ...editedService, title: e.target.value })}
                                style={{ width: '100%', padding: '0.5rem', border: '1px solid #ddd', borderRadius: '4px' }}
                                required
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Image URL</label>
                            <input
                                type="text"
                                value={editedService.image}
                                onChange={e => setEditedService({ ...editedService, image: e.target.value })}
                                style={{ width: '100%', padding: '0.5rem', border: '1px solid #ddd', borderRadius: '4px' }}
                                required
                            />
                        </div>
                    </div>

                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Description</label>
                        <textarea
                            value={editedService.description}
                            onChange={e => setEditedService({ ...editedService, description: e.target.value })}
                            style={{ width: '100%', padding: '0.5rem', border: '1px solid #ddd', borderRadius: '4px', minHeight: '80px' }}
                            required
                        />
                    </div>

                    {/* Advanced Customization Editor */}
                    <div style={{ marginBottom: '2rem' }}>
                        <h4 style={{ marginBottom: '0.5rem', color: '#4b5563' }}>Advanced Customization (Options, Sub-categories)</h4>
                        <div style={{ background: '#f9fafb', padding: '1rem', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
                            <RecursivePropertyEditor
                                data={editedService.customization}
                                onChange={(newCustomization) => setEditedService({ ...editedService, customization: newCustomization })}
                            />
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', borderTop: '1px solid #eee', paddingTop: '1rem' }}>
                        <button type="button" onClick={onCancel} style={{ padding: '0.5rem 1.5rem', background: 'white', border: '1px solid #d1d5db', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
                        <button type="submit" className="btn-action" style={{ padding: '0.5rem 1.5rem' }}>Save Changes</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ServiceEditor;
