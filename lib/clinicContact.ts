export const CLINIC_PHONE = '+91 9919999731';
const phoneDigits = CLINIC_PHONE.replace(/\D/g, '');

export const CLINIC_TEL = `tel:+${phoneDigits}`;
export const CLINIC_WHATSAPP_URL = `https://wa.me/${phoneDigits}`;
