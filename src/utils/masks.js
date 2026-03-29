/**
 * Phone mask: (99) 99999-9999
 */
export const maskPhone = (value) => {
    if (!value) return '';
    const digits = value.replace(/\D/g, '');
    if (digits.length <= 2) return digits;
    if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
};

/**
 * Currency mask: R$ 9.999,99
 */
export const maskCurrency = (value) => {
    if (!value) return '';
    const stringValue = value.toString();
    const digits = stringValue.replace(/\D/g, '');

    if (digits.length === 0) return '';

    const numberValue = parseInt(digits, 10) / 100;
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
        minimumFractionDigits: 2,
    }).format(numberValue);
};

export const parseCurrency = (maskedValue) => {
    if (!maskedValue) return 0;
    // Remove non-numeric characters except comma
    const clean = maskedValue.replace(/\./g, '').replace('R$', '').replace(',', '.').trim();
    return parseFloat(clean) || 0;
};
