export const validWa = (n: string) => /^\d{8,15}$/.test(n);
export const waLink = (n: string, msg: string) => `https://wa.me/${n}?text=${encodeURIComponent(msg)}`;
