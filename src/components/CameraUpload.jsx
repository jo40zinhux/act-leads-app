import React, { useRef, useState } from 'react';
import { Camera, Image as ImageIcon, X } from 'lucide-react';
import { Button } from './Button';
import './CameraUpload.css';

export const CameraUpload = ({ onChange, value, error }) => {
    const fileInputRef = useRef(null);
    const [previewUrl, setPreviewUrl] = useState(value || null);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Create a local preview
        const url = URL.createObjectURL(file);
        setPreviewUrl(url);
        onChange(file);
    };

    const handleClear = (e) => {
        e.stopPropagation();
        setPreviewUrl(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        onChange(null);
    };

    return (
        <div className={`camera-upload-container ${error ? 'error' : ''}`}>
            {!previewUrl ? (
                <label className="camera-upload-label">
                    <input
                        type="file"
                        accept="image/*"
                        capture="environment" // Hints mobile devices to use back camera initially
                        className="camera-hidden-input"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                    />
                    <div className="camera-upload-content">
                        <Camera size={48} className="camera-icon-main" />
                        <p className="font-semibold mt-2">Tirar foto do Sofá</p>
                        <p className="text-muted" style={{ fontSize: '0.875rem' }}>ou escolher da galeria</p>
                    </div>
                </label>
            ) : (
                <div className="camera-preview-wrapper">
                    <img src={previewUrl} alt="Preview do Sofá" className="camera-preview-img" />
                    <button type="button" onClick={handleClear} className="camera-clear-btn" aria-label="Remover foto">
                        <X size={20} />
                    </button>
                </div>
            )}
            {error && <p className="form-error-text" style={{ marginTop: '0.5rem' }}>{error}</p>}
        </div>
    );
};
