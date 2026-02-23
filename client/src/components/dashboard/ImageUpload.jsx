import React, { useState } from 'react';
import API_URL from '../../config';

const ImageUpload = ({ currentImage, onImageChange, placeholder = "Upload Image" }) => {
    const [uploading, setUploading] = useState(false);
    const [preview, setPreview] = useState(currentImage);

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
                // data.filePath is like '/images/filename.ext'
                onImageChange(data.filePath);
            } else {
                console.error("Upload failed");
                alert("Image upload failed");
                // Revert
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

            {/* Hidden Input + Label Overlay */}
            <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                id={`file-upload-${Math.random()}`} // random ID for uniqueness if multiple
                style={{ display: 'none' }}
            />
            <label
                htmlFor={`file-upload-${Math.random()}`} // Will fix ID in a better way, actually let's use a ref or just absolute positioning
                style={{
                    position: 'absolute', bottom: 0, right: 0, left: 0,
                    background: 'rgba(0,0,0,0.6)', color: 'white',
                    textAlign: 'center', padding: '0.5rem', cursor: 'pointer',
                    fontSize: '0.8rem', transition: 'background 0.2s'
                }}
                onClick={(e) => {
                    // Trigger the sibling input. 
                    // Since IDs are tricky with rand, let's just use DOM traverse or a simple click handler on parent? 
                    // Better: Just make the label wrap the input, but input is hidden.
                    e.currentTarget.previousSibling.click();
                }}
            >
                {uploading ? '...' : '📷 Change Photo'}
            </label>
        </div>
    );
};

export default ImageUpload;
