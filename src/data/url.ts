/** Address of a file or page, whatever folder the site is served from. */
export const url = (path = '') => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path}`;
