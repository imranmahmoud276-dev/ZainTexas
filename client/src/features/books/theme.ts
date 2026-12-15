/**
 * Texas Coffee & Dairy Lounge look, taken from the brand pictures in
 * "zain reference" (banner, signboard, grand opening flyer):
 * espresso brown, cream parchment, gold trim, serif headings, green leaf accent.
 *
 * Kept local to the books feature. When Imran adds shared theme tokens to
 * client/src/index.css (@theme), swap these for the shared names.
 */
export const colors = {
  espresso: '#2b1a12', // dark panels, headings
  roast: '#4a2c1d', // secondary brown
  cream: '#f6ecd9', // page background (parchment)
  paper: '#fffaf0', // cards
  gold: '#c9a15a', // trim, borders, highlights
  goldDark: '#a8833f', // pressed gold, gold text on cream
  leaf: '#4f7a3a', // small green accent (digital copy badge)
  danger: '#a33a2b', // errors, hide/destructive actions
}

export const fonts = {
  heading: 'Georgia, "Times New Roman", serif',
  tagline: '"Brush Script MT", "Segoe Script", cursive',
}
