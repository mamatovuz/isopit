export const NAV_IDS = ['about', 'products', 'services', 'order', 'contact'] as const;
export type NavId = (typeof NAV_IDS)[number];
