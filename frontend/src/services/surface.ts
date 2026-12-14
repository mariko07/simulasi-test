// The same build is served on two domains: the member site and the admin backoffice (backoffice.<member domain>).
// The domain decides which app starts. The server enforces the split on its own (backend/src/modules/auth/surface.ts);
// this only decides what the browser shows.
export const isBackoffice = /^backoffice\./i.test(window.location.hostname);

// Address of the member site, for links out of the backoffice.
export const memberSiteUrl = `${window.location.protocol}//${window.location.host.replace(/^backoffice\./i, '')}/`;
