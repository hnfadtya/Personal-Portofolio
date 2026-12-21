export type Focus = 'ai' | 'software';

// Keep in sync with the inline script in Base.astro.
export function resolveFocus(search: string): Focus {
  const value = new URLSearchParams(search).get('focus');
  return value !== null && value.toLowerCase() === 'software' ? 'software' : 'ai';
}
