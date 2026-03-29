import React from 'react';
import './Button.css';

export const Button = ({
    children,
    type = 'button',
    variant = 'primary', // primary, secondary, outline, text
    size = 'md', // sm, md, lg
    fullWidth = false,
    isLoading = false,
    disabled = false,
    onClick,
    className = '',
    icon: Icon
}) => {
    const baseClass = `btn btn-${variant} btn-${size} ${fullWidth ? 'btn-block' : ''} ${className}`;

    return (
        <button
            type={type}
            className={baseClass}
            disabled={disabled || isLoading}
            onClick={onClick}
        >
            {isLoading ? (
                <span className="loader-spinner"></span>
            ) : (
                <>
                    {Icon && <Icon size={18} className="btn-icon" />}
                    {children}
                </>
            )}
        </button>
    );
};
