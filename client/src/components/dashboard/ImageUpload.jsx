import React, { useState, useRef } from 'react';
import API_URL from '../../config';

const ImageUpload = ({ currentImage, onImageChange, placeholder = "Upload Image" }) => {
    const [uploading, setUploading] = useState(false);
    const [preview, setPreview] = useState(currentImage);
    const fileInputRef = useRef(null);

    // Sync remote changes
    React.useEffect(() => {
        setPreview(currentImage);
    }, [currentImage]);

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Create local preview immediately
        const objectUrl = URL.createObjectURL(file);
        setPreview(objectUrl);
        setUploading(true);

        const formData = new FormData();
        formData.append('image', file);

        try {
            const res = await fetch(`${API_URL}/api/upload`, {
                method: 'POST',
                body: formData
            });

            if (res.ok) {
                const data = await res.json();
                onImageChange(data.filePath);
            } else {
                console.error("Upload failed");
                alert("Image upload failed");
                setPreview(currentImage);
            }
        } catch (err) {
            console.error(err);
            alert("Error uploading image");
            setPreview(currentImage);
        } finally {
            setUploading(false);
        }
    };

    const handleClick = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    return (
        <div style={{ position: 'relative', width: '100%', height: '100%' }}>
            <img
                src={preview}
                alt="Upload Preview"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => e.target.src = '/images/placeholder.jpg'}
            />
            {uploading && (
                <div style={{
                    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(255,255,255,0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center'
                }}>
                    <span style={{ fontWeight: 'bold', color: '#3b82f6' }}>Uploading...</span>
                </div>
            )}

            {/* Hidden file input */}
            <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                ref={fileInputRef}
                style={{ display: 'none' }}
            />
            {/* Clickable overlay button */}
            <button
                type="button"
                onClick={handleClick}
                style={{
                    position: 'absolute', bottom: 0, right: 0, left: 0,
                    background: 'rgba(0,0,0,0.6)', color: 'white',
                    textAlign: 'center', padding: '0.5rem', cursor: 'pointer',
                    fontSize: '0.8rem', transition: 'background 0.2s',
                    border: 'none', width: '100%'
                }}
            >
                {uploading ? '...' : '📷 Change Photo'}
            </button>
        </div>
    );
};

export default ImageUpload;
