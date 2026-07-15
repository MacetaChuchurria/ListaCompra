import { ValidationResult } from '../types';

export const generateGroupCode = (): string => {
    const chars: string = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code: string = '';
    for (let i: number = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
};

export const validateCode = (code: string): boolean => {
    return /^[A-Z0-9]{6}$/.test(code.toUpperCase());
};

export const validateGroupCode = (code: string): ValidationResult => {
    if (!code || code.trim().length === 0) {
        return { isValid: false, errorMessage: 'El código no puede estar vacío' };
    }
    if (code.length !== 6) {
        return { isValid: false, errorMessage: 'El código debe tener exactamente 6 caracteres' };
    }
    if (!/^[A-Z0-9]+$/.test(code.toUpperCase())) {
        return { isValid: false, errorMessage: 'El código solo puede contener letras mayúsculas y números' };
    }
    return { isValid: true };
};
