import React from 'react';
import './Forms.css';

export const Select = ({
    label,
    name,
    error,
    value,
    onChange,
    options = [],
    disabled = false,
    required = false,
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
            <select
                id={name}
                name={name}
                className={`form-select variant-${variant} ${value === '' && variant === 'underlined' ? 'select-placeholder' : ''} ${error ? 'error' : ''}`}
                value={value}
                onChange={onChange}
                disabled={disabled}
                required={required}
            >
                <option value="" disabled className="placeholder-option">
                    {variant === 'underlined' ? label || 'Selecione' : 'Selecione uma opção'}
                </option>
                {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>
            {error && <span className="form-error-text">{error}</span>}
        </div>
    );
};
