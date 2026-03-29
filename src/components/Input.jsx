import React from 'react';
import './Forms.css';

export const Input = ({
    label,
    name,
    type = 'text',
    error,
    value,
    onChange,
    placeholder,
    disabled = false,
    required = false,
    maxLength,
    variant = 'outline', // 'outline' | 'underlined'
    className = '',
}) => {
    return (
        <div className={`form-group ${className}`}>
            {label && variant === 'outline' && (
                <label htmlFor={name} className="form-label">
                    {label} {required && <span style={{ color: 'var(--error)' }}>*</span>}
                </label>
            )}
            <input
                id={name}
                name={name}
                type={type}
                className={`form-input variant-${variant} ${error ? 'error' : ''}`}
                value={value}
                onChange={onChange}
                placeholder={variant === 'underlined' ? label || placeholder : placeholder}
                disabled={disabled}
                required={required}
                maxLength={maxLength}
            />
            {error && <span className="form-error-text">{error}</span>}
        </div>
    );
};
