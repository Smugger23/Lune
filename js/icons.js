// Hand-drawn multi-color storybook fantasy tavern icons & warm candlelit palette.

const INK = '#1B131E';

export const CATEGORY_ICONS = {
  // Steaming wooden tavern stew bowl & crusty bread
  utensils: `<svg viewBox="0 0 28 28" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <path d="M9.5 6.8c-.8-1 .5-2.1 0-3.2" stroke="#EEDFC7" stroke-width="1.3" opacity=".82"/>
    <path d="M14 6.2c-.8-1 .5-2.1 0-3.2" stroke="#E8B86D" stroke-width="1.3" opacity=".85"/>
    <path d="M18.5 6.8c-.8-1 .5-2.1 0-3.2" stroke="#EEDFC7" stroke-width="1.3" opacity=".78"/>
    <path d="M4.5 13h19c0 5.6-3.7 9.4-9.5 9.4S4.5 18.6 4.5 13Z" fill="#9E6240" stroke="${INK}" stroke-width="1.6"/>
    <path d="M5.6 15.2h16.8" stroke="#C78A5B" stroke-width="1.3" opacity=".65"/>
    <ellipse cx="14" cy="12.8" rx="9.3" ry="2.9" fill="#D97F43" stroke="${INK}" stroke-width="1.5"/>
    <circle cx="10.4" cy="12.7" r="1.3" fill="#F2C679"/>
    <circle cx="16.9" cy="13.1" r="1.15" fill="#88C496"/>
    <ellipse cx="13.8" cy="12.2" rx="1.6" ry=".9" fill="#F5E4C8" opacity=".6"/>
    <path d="M9.2 22.8h9.6" stroke="${INK}" stroke-width="1.8"/>
    <path d="M19.8 11.4l3.7-3.4" stroke="#E8B86D" stroke-width="2" />
    <path d="M19.8 11.4l3.7-3.4" stroke="${INK}" stroke-width=".65"/>
  </svg>`,

  // Cozy steaming tavern mug with golden crema swirl
  coffee: `<svg viewBox="0 0 28 28" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <path d="M10.2 7.2c-.8-1 .7-2 .1-3.2" stroke="#F5EBDC" stroke-width="1.25" opacity=".82"/>
    <path d="M14.4 6.5c-.8-1 .7-2 .1-3.2" stroke="#E8B86D" stroke-width="1.25" opacity=".85"/>
    <path d="M18.6 13.4h2.1a2.7 2.7 0 0 1 0 5.4h-2.1" fill="none" stroke="${INK}" stroke-width="3.2"/>
    <path d="M18.6 13.4h2.1a2.7 2.7 0 0 1 0 5.4h-2.1" fill="none" stroke="#C99A63" stroke-width="1.5"/>
    <path d="M6.2 10.6h12.6v7.7a4.6 4.6 0 0 1-4.6 4.6h-3.4a4.6 4.6 0 0 1-4.6-4.6v-7.7Z" fill="#B5754A" stroke="${INK}" stroke-width="1.6"/>
    <path d="M6.7 13.8h11.6v2.1H6.7Z" fill="#8A5233" opacity=".55"/>
    <path d="M7.8 17.8h9.4" stroke="#E8B86D" stroke-width="1.2" opacity=".7"/>
    <ellipse cx="12.5" cy="10.6" rx="6.3" ry="2.1" fill="#F2DEC1" stroke="${INK}" stroke-width="1.4"/>
    <path d="M10.1 10.5c1.1-.7 3.6-.7 4.8 0" stroke="#7A492D" stroke-width="1.2"/>
  </svg>`,

  // Antique brass travel compass
  car: `<svg viewBox="0 0 28 28" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <circle cx="14" cy="4.8" r="1.8" fill="none" stroke="#E8B86D" stroke-width="1.5"/>
    <rect x="12.1" y="5.8" width="3.8" height="2.2" rx="1" fill="#D29A4E" stroke="${INK}" stroke-width="1.2"/>
    <circle cx="14" cy="15.2" r="9" fill="#DDA75C" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="14" cy="15.2" r="6.7" fill="#EAE0CE" stroke="${INK}" stroke-width="1.2"/>
    <circle cx="14" cy="15.2" r="5.6" fill="#8FB4DC" opacity=".32"/>
    <path d="M14 9.7v1.1M14 19.6v1.1M8.5 15.2h1.1M18.4 15.2h1.1" stroke="${INK}" stroke-width="1.2"/>
    <path d="M16.9 12.1l-1.5 4.2-4.3 2 1.5-4.2 4.3-2Z" fill="#D6686E" stroke="${INK}" stroke-width="1"/>
    <path d="M11.1 18.3l4.3-2-1.4-1.3-2.9 3.3Z" fill="#5D7CA6"/>
    <circle cx="14" cy="15.2" r="1.2" fill="#F2C679" stroke="${INK}" stroke-width="1"/>
  </svg>`,

  // Wooden merchant cart wheel / winged journey compass
  bike: `<svg viewBox="0 0 28 28" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <circle cx="14" cy="14" r="8.6" fill="#B67B4E" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="14" cy="14" r="5.8" fill="#4A353D" stroke="${INK}" stroke-width="1.2"/>
    <path d="M14 8.2v11.6M8.2 14h11.6M9.9 9.9l8.2 8.2M18.1 9.9l-8.2 8.2" stroke="#D9A773" stroke-width="1.4"/>
    <circle cx="14" cy="14" r="2.2" fill="#E8B86D" stroke="${INK}" stroke-width="1.2"/>
  </svg>`,

  // Woven wicker market basket with herbs & warm loaf
  basket: `<svg viewBox="0 0 28 28" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <path d="M8.5 13c0-4.2 2.4-7 5.5-7s5.5 2.8 5.5 7" stroke="${INK}" stroke-width="2.6"/>
    <path d="M8.5 13c0-4.2 2.4-7 5.5-7s5.5 2.8 5.5 7" stroke="#C9965F" stroke-width="1.3"/>
    <path d="M7.6 13.4c-.6-2.4 1.3-4.6 3.5-3.9 1.6.5 1.8 2.4 1.8 3.9" fill="#88C496" stroke="${INK}" stroke-width="1.2"/>
    <path d="M13.2 13.5c.4-2.5 2.6-4.2 4.6-3.2 1.4.7 1.7 2 1.5 3.2" fill="#D9A76A" stroke="${INK}" stroke-width="1.2"/>
    <path d="M4.6 13.5h18.8l-1.9 8.2a2.2 2.2 0 0 1-2.1 1.7H8.6a2.2 2.2 0 0 1-2.1-1.7l-1.9-8.2Z" fill="#C98E55" stroke="${INK}" stroke-width="1.6"/>
    <path d="M5.7 17h16.6M6.5 20.1h15" stroke="#85532E" stroke-width="1.15" opacity=".7"/>
    <path d="M10.4 13.6l.6 9.5M14 13.6v9.5M17.6 13.6l-.6 9.5" stroke="#85532E" stroke-width="1" opacity=".55"/>
    <rect x="4" y="12.2" width="20" height="2.4" rx="1.2" fill="#DDA75C" stroke="${INK}" stroke-width="1.3"/>
  </svg>`,

  // Tied leather coin satchel with brass shimmer
  bag: `<svg viewBox="0 0 28 28" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <path d="M10.8 7.5L9.2 4.4l3.3 1.4L14 4l1.5 1.8 3.3-1.4-1.6 3.1" fill="#C98E55" stroke="${INK}" stroke-width="1.4"/>
    <path d="M10.2 8.2h7.6c3.7 2.8 5.2 6.8 4.4 11-.6 3.2-3.4 4.8-8.2 4.8s-7.6-1.6-8.2-4.8c-.8-4.2.7-8.2 4.4-11Z" fill="#B76D52" stroke="${INK}" stroke-width="1.6"/>
    <path d="M10.1 8.4h7.8" stroke="#E8B86D" stroke-width="2.2"/>
    <path d="M10.1 8.4h7.8" stroke="${INK}" stroke-width=".7"/>
    <circle cx="14" cy="15.8" r="3.4" fill="#E8B86D" stroke="${INK}" stroke-width="1.25"/>
    <path d="M14 13.8v4M12.7 15.8h2.6" stroke="#7A4C1F" stroke-width="1.15"/>
    <circle cx="20.8" cy="11.2" r="1.2" fill="#F5DF9D"/>
  </svg>`,

  // Rolled parchment scroll with wax seal
  receipt: `<svg viewBox="0 0 28 28" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <path d="M7.5 6.2a2.1 2.1 0 0 1 2.1-2.1h10.8a2.1 2.1 0 0 1 0 4.2H9.6" fill="#E8D8BE" stroke="${INK}" stroke-width="1.5"/>
    <path d="M7.5 6.2v15.4a2.2 2.2 0 0 0 2.2 2.2h8.6a2.2 2.2 0 0 0 2.2-2.2V8.3H9.6a2.1 2.1 0 0 1-2.1-2.1Z" fill="#EFE2CB" stroke="${INK}" stroke-width="1.5"/>
    <path d="M10.5 11.4h6.8M10.5 14.3h5.4M10.5 17.2h4" stroke="#8F735D" stroke-width="1.2"/>
    <circle cx="17.8" cy="19.6" r="3.3" fill="#D25D6F" stroke="${INK}" stroke-width="1.3"/>
    <path d="M17.8 17.8l.5 1.1 1.1.4-1.1.4-.5 1.1-.5-1.1-1.1-.4 1.1-.4.5-1.1Z" fill="#F7E6CA"/>
  </svg>`,

  // Glowing amethyst crystal & sparkles
  sparkles: `<svg viewBox="0 0 28 28" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <path d="M14 4.2l5.8 7.1-1.8 11.1L14 24.4l-4-2-1.8-11.1L14 4.2Z" fill="#B993DB" stroke="${INK}" stroke-width="1.6"/>
    <path d="M14 4.2l2.6 8.2-2.6 12-2.6-12L14 4.2Z" fill="#D9BDF2" opacity=".72"/>
    <path d="M8.2 11.3L14 13.8l5.8-2.5" stroke="${INK}" stroke-width="1.1" opacity=".55"/>
    <path d="M22.2 5.4l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6.6-1.6Z" fill="#F5DE9B"/>
    <path d="M5.4 17.2l.45 1.2 1.2.45-1.2.45-.45 1.2-.45-1.2-1.2-.45 1.2-.45.45-1.2Z" fill="#E8B86D"/>
  </svg>`,

  // Corked glass emerald healing potion bottle
  heart: `<svg viewBox="0 0 28 28" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <rect x="11.6" y="4" width="4.8" height="3.2" rx="1" fill="#C48D5C" stroke="${INK}" stroke-width="1.4"/>
    <path d="M10.4 7.3h7.2v2.1h-7.2Z" fill="#DCE4E8" stroke="${INK}" stroke-width="1.3"/>
    <path d="M11.1 9.4h5.8l1.2 2.2a7.1 7.1 0 1 1-8.2 0l1.2-2.2Z" fill="#CFE2E5" opacity=".32" stroke="${INK}" stroke-width="1.6"/>
    <path d="M7.6 16.5a6.5 6.5 0 0 0 12.8 0c-1.8-.9-3.6.7-6.4.2-2.8-.5-4.3-1.2-6.4-.2Z" fill="#6EBE89" stroke="${INK}" stroke-width="1.2"/>
    <path d="M10.4 13.3c-.9 1-1.3 2.3-1.2 3.7" stroke="#F5EBDC" stroke-width="1.4" opacity=".82"/>
    <circle cx="15.8" cy="19" r=".95" fill="#C7F2D0"/>
    <circle cx="12.5" cy="18.2" r=".7" fill="#C7F2D0"/>
  </svg>`,

  // Crystal gazing orb (Wi-Fi / Online)
  wifi: `<svg viewBox="0 0 28 28" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <path d="M8.5 21.8h11l1.2 2.2H7.3l1.2-2.2Z" fill="#8C5D43" stroke="${INK}" stroke-width="1.5"/>
    <circle cx="14" cy="13.2" r="8" fill="#8FB4DC" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="14" cy="13.2" r="5.9" fill="#B5CBEB" opacity=".55"/>
    <path d="M10.3 9.7c1.1-1.2 2.8-1.7 4.2-1.4" stroke="#F7F1E8" stroke-width="1.6"/>
    <path d="M16.5 13.2l.55 1.3 1.3.55-1.3.55-.55 1.3-.55-1.3-1.3-.55 1.3-.55.55-1.3Z" fill="#F5EBDC"/>
  </svg>`,

  // Brass melody lute / music note
  music: `<svg viewBox="0 0 28 28" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <path d="M11 19.2V7.8l9.8-2.4v11.4" stroke="${INK}" stroke-width="2.9"/>
    <path d="M11 19.2V7.8l9.8-2.4v11.4" stroke="#E8B86D" stroke-width="1.5"/>
    <path d="M11 10.7l9.8-2.4" stroke="#E8B86D" stroke-width="1.8"/>
    <ellipse cx="8.6" cy="20" rx="3.3" ry="2.5" transform="rotate(-14 8.6 20)" fill="#E8B86D" stroke="${INK}" stroke-width="1.5"/>
    <ellipse cx="18.4" cy="17.6" rx="3.3" ry="2.5" transform="rotate(-14 18.4 17.6)" fill="#D67D4F" stroke="${INK}" stroke-width="1.5"/>
  </svg>`,

  // Enchanted lantern film / storybook theatre ticket
  film: `<svg viewBox="0 0 28 28" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <rect x="4" y="7.5" width="20" height="13" rx="2.5" fill="#C97F8C" stroke="${INK}" stroke-width="1.6"/>
    <rect x="6.8" y="10" width="14.4" height="8" rx="1.2" fill="#EFE0C6" stroke="${INK}" stroke-width="1.15"/>
    <path d="M14 11.4l1.1 2.2 2.4.3-1.8 1.6.4 2.3-2.1-1.1-2.1 1.1.4-2.3-1.8-1.6 2.4-.3 1.1-2.2Z" fill="#E8B86D" stroke="${INK}" stroke-width=".9"/>
  </svg>`,

  // Wooden tavern d20 / game die
  gamepad: `<svg viewBox="0 0 28 28" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <path d="M14 4.2l8.5 4.9v9.8L14 23.8l-8.5-4.9V9.1L14 4.2Z" fill="#9D82BE" stroke="${INK}" stroke-width="1.6"/>
    <path d="M14 4.2l5 8.5-5 11.1-5-11.1 5-8.5Z" fill="#C3A6E3" opacity=".68"/>
    <path d="M5.5 9.1L9 12.7h10l3.5-3.6M9 12.7L5.5 18.9M19 12.7l3.5 6.2" stroke="${INK}" stroke-width="1.1" opacity=".55"/>
    <circle cx="14" cy="13.4" r="1.4" fill="#F5EBDC"/>
  </svg>`,

  // Cozy thatched tavern cottage
  home: `<svg viewBox="0 0 28 28" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <rect x="18.2" y="6.2" width="3.2" height="5.5" rx=".6" fill="#9E6240" stroke="${INK}" stroke-width="1.3"/>
    <path d="M6.5 13.8h15v9.2h-15z" fill="#E8D8BE" stroke="${INK}" stroke-width="1.5"/>
    <path d="M3.8 14.2L14 5.5l10.2 8.7H3.8Z" fill="#C26D4F" stroke="${INK}" stroke-width="1.6"/>
    <path d="M12.2 23v-4.6a1.8 1.8 0 0 1 3.6 0V23" fill="#8C593A" stroke="${INK}" stroke-width="1.4"/>
    <circle cx="9.4" cy="17.8" r="1.6" fill="#F2C679" stroke="${INK}" stroke-width="1.1"/>
  </svg>`,

  // Star wand (Electricity / Energy)
  bolt: `<svg viewBox="0 0 28 28" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <path d="M6.2 22.2L17.4 11" stroke="${INK}" stroke-width="4"/>
    <path d="M6.2 22.2L17.4 11" stroke="#A66E49" stroke-width="2.2"/>
    <path d="M18.8 4.2l1.6 3.7 4 .4-3 2.7.9 3.9-3.5-2-3.5 2 .9-3.9-3-2.7 4-.4 1.6-3.7Z" fill="#F2C679" stroke="${INK}" stroke-width="1.3"/>
  </svg>`,

  // Blue mana vial (Water)
  droplet: `<svg viewBox="0 0 28 28" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <rect x="11.6" y="4.2" width="4.8" height="3" rx="1" fill="#C48D5C" stroke="${INK}" stroke-width="1.3"/>
    <circle cx="14" cy="16.4" r="7.2" fill="#77A3D4" stroke="${INK}" stroke-width="1.6"/>
    <path d="M10.5 13.4c-.9 1.1-1.3 2.3-1.2 3.5" stroke="#F5EBDC" stroke-width="1.5" opacity=".82"/>
    <circle cx="16.2" cy="18.6" r="1.1" fill="#CFE2FA"/>
    <path d="M11.6 7.2h4.8l-.8 2.4h-3.2l-.8-2.4Z" fill="#DCE4E8" stroke="${INK}" stroke-width="1.2"/>
  </svg>`,

  // Antique leather spellbook
  book: `<svg viewBox="0 0 28 28" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <rect x="5.8" y="4.6" width="16.4" height="18.8" rx="2.2" fill="#7D5C91" stroke="${INK}" stroke-width="1.6"/>
    <path d="M8.8 4.6v18.8" stroke="#533863" stroke-width="1.8"/>
    <path d="M15.2 9.2c-1.8.8-2.3 3-1.1 4.6 1.2 1.6 3.5 1.8 4.6.5-1.4.2-2.8-.6-3.2-2-.3-1.1-.1-2.2-.3-3.1Z" fill="#E8B86D"/>
    <path d="M10.5 18.8h8.5" stroke="#E8B86D" stroke-width="1.2" opacity=".7"/>
    <rect x="17.5" y="21.2" width="2.4" height="4" rx=".6" fill="#D87A88" stroke="${INK}" stroke-width="1"/>
  </svg>`,

  // Ribbon parcel gift
  gift: `<svg viewBox="0 0 28 28" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <rect x="5.2" y="12.2" width="17.6" height="11" rx="2" fill="#D68E68" stroke="${INK}" stroke-width="1.6"/>
    <rect x="4" y="8.8" width="20" height="4" rx="1.4" fill="#E5A27B" stroke="${INK}" stroke-width="1.5"/>
    <rect x="12.4" y="8.8" width="3.2" height="14.4" fill="#D87A88" stroke="${INK}" stroke-width="1.1"/>
    <path d="M14 8.8c-2.8-3.8-6-2.5-5.3-.5.5 1.4 3.2 1.2 5.3.5ZM14 8.8c2.8-3.8 6-2.5 5.3-.5-.5 1.4-3.2 1.2-5.3.5Z" fill="#D87A88" stroke="${INK}" stroke-width="1.3"/>
  </svg>`,

  // Sealed winged letter (Travel)
  plane: `<svg viewBox="0 0 28 28" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <path d="M8.8 11.2c-3-3.2-6-2.8-6.4-.8-.3 1.8 2.4 3.6 6.4 4.1" fill="#F2E6D6" stroke="${INK}" stroke-width="1.3"/>
    <path d="M19.2 11.2c3-3.2 6-2.8 6.4-.8.3 1.8-2.4 3.6-6.4 4.1" fill="#F2E6D6" stroke="${INK}" stroke-width="1.3"/>
    <rect x="7.8" y="9.8" width="12.4" height="9.4" rx="1.6" fill="#EFE0C6" stroke="${INK}" stroke-width="1.5"/>
    <path d="M8.2 10.4l5.8 4.8 5.8-4.8" stroke="${INK}" stroke-width="1.3"/>
    <circle cx="14" cy="15.2" r="2.1" fill="#D25D6F" stroke="${INK}" stroke-width="1"/>
  </svg>`,

  // Hooded traveler cloak
  shirt: `<svg viewBox="0 0 28 28" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <path d="M14 4.4c-3.8 0-5.4 3.3-4.8 5.4L5 22.8h18L18.8 9.8c.6-2.1-1-5.4-4.8-5.4Z" fill="#6F8C78" stroke="${INK}" stroke-width="1.6"/>
    <path d="M14 9.5v13.3" stroke="${INK}" stroke-width="1.3"/>
    <circle cx="14" cy="11.2" r="1.8" fill="#E8B86D" stroke="${INK}" stroke-width="1.1"/>
  </svg>`,

  // Knight shield (Fitness / Strength)
  dumbbell: `<svg viewBox="0 0 28 28" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <path d="M14 4.2l8.5 3.1v6.9c0 5-3.6 8.3-8.5 9.8-4.9-1.5-8.5-4.8-8.5-9.8V7.3L14 4.2Z" fill="#9AA5BA" stroke="${INK}" stroke-width="1.6"/>
    <path d="M14 7.3v13.4" stroke="#E8B86D" stroke-width="2"/>
    <path d="M8.6 12.2h10.8" stroke="#E8B86D" stroke-width="2"/>
    <circle cx="14" cy="12.2" r="1.6" fill="#D87A88" stroke="${INK}" stroke-width="1"/>
  </svg>`,

  // Wooden tavern signpost (Parking)
  parking: `<svg viewBox="0 0 28 28" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <rect x="12.7" y="5" width="2.6" height="19" rx="1" fill="#8C593A" stroke="${INK}" stroke-width="1.4"/>
    <path d="M6.5 8h12.8l3.5 3.4-3.5 3.4H6.5V8Z" fill="#C98E55" stroke="${INK}" stroke-width="1.5"/>
    <path d="M11.6 13.3V9.5h2a1.3 1.3 0 0 1 0 2.6h-2" stroke="#F5EBDC" stroke-width="1.4"/>
  </svg>`,

  // Enchanted flying broomstick (Ojek!)
  broom: `<svg viewBox="0 0 28 28" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <!-- Tiny speed trails / magic sparkles -->
    <path d="M4.2 12.2l3.1-1.1M5.6 8.6l2-.7" stroke="#E8B86D" stroke-width="1.25" opacity=".78"/>
    <path d="M21.4 4.4l.5 1.3 1.3.5-1.3.5-.5 1.3-.5-1.3-1.3-.5 1.3-.5.5-1.3Z" fill="#F5DF9D"/>
    <circle cx="17.2" cy="5.6" r=".95" fill="#C49ED8"/>
    <!-- Sweeping wooden handle -->
    <path d="M23.5 7.5L10.8 17.6" stroke="${INK}" stroke-width="3.9"/>
    <path d="M23.5 7.5L10.8 17.6" stroke="#A86E48" stroke-width="2.1"/>
    <!-- Golden bristles fanned in flight -->
    <path d="M10.9 17.4c-1.8-.9-4.1-.3-5.9 1.6-1.1 1.2-1.6 2.8-1.3 4.3 2.1.6 4.7.1 6.7-1.4 1.6-1.2 2-3 .5-4.5Z" fill="#DFAA5E" stroke="${INK}" stroke-width="1.5"/>
    <path d="M9.6 19.3l-4.2 2.4M10.3 20.6l-3.4 2.2M8.8 18.2l-3.7 1.3" stroke="#8C5926" stroke-width="1.05" opacity=".72"/>
    <!-- Brass / rose binding band -->
    <path d="M12.2 15.6l-2.3 2.9 1.9 1.6 2.3-2.9-1.9-1.6Z" fill="#D26A7C" stroke="${INK}" stroke-width="1.35"/>
    <circle cx="11.9" cy="17.8" r=".75" fill="#F5DF9D"/>
  </svg>`,

  // Cozy woodland toadstool mushroom
  mushroom: `<svg viewBox="0 0 28 28" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <path d="M11 14.5h6l1.3 7.6a1.5 1.5 0 0 1-1.5 1.7h-5.6a1.5 1.5 0 0 1-1.5-1.7L11 14.5Z" fill="#EFE0C6" stroke="${INK}" stroke-width="1.5"/>
    <path d="M4.6 15.2C5.2 8.2 9.2 4.6 14 4.6s8.8 3.6 9.4 10.6c-4.2 1.4-14.6 1.4-18.8 0Z" fill="#CF6B67" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="10.2" cy="10.2" r="1.7" fill="#F5E7CE"/>
    <circle cx="16.8" cy="9.4" r="1.4" fill="#F5E7CE"/>
    <circle cx="14.2" cy="13" r="1.15" fill="#F5E7CE"/>
  </svg>`,

  // Healing herb leaf / pill
  pill: `<svg viewBox="0 0 28 28" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <path d="M6.5 21.5C6.5 11.2 13 6 21.5 6.5 22 15 16.8 21.5 6.5 21.5Z" fill="#88C496" stroke="${INK}" stroke-width="1.6"/>
    <path d="M6.5 21.5L18.2 9.8" stroke="#2D5739" stroke-width="1.4"/>
    <path d="M11.5 16.5l-.6-3.2M14.5 13.5l3.2.6" stroke="#2D5739" stroke-width="1.1"/>
  </svg>`,

  // Antique brass hanging tavern lantern (Other / Default)
  moon: `<svg viewBox="0 0 28 28" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <path d="M12.2 5.4a1.8 1.8 0 0 1 3.6 0" stroke="#E8B86D" stroke-width="1.5"/>
    <path d="M8.5 9.2h11l-1.5-2.6h-8L8.5 9.2Z" fill="#8F6240" stroke="${INK}" stroke-width="1.4"/>
    <rect x="9" y="9.2" width="10" height="10.8" rx="1.6" fill="#F2C679" stroke="${INK}" stroke-width="1.5"/>
    <ellipse cx="14" cy="14.9" rx="2.4" ry="3.4" fill="#FFF3D1"/>
    <path d="M11.5 9.2v10.8M16.5 9.2v10.8" stroke="#5A3E30" stroke-width="1"/>
    <rect x="7.8" y="20" width="12.4" height="3" rx="1.2" fill="#8F6240" stroke="${INK}" stroke-width="1.4"/>
  </svg>`
};

export const UI_ICONS = {
  moonLogo: `<svg viewBox="0 0 28 28" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M19.8 16.2a7.6 7.6 0 0 1-9.4-9.4 8.6 8.6 0 1 0 9.4 9.4Z" fill="#F5DF9D" stroke="${INK}" stroke-width="1.5"/>
    <path d="M20.4 5.4l.85 2.1 2.1.85-2.1.85-.85 2.1-.85-2.1-2.1-.85 2.1-.85.85-2.1Z" fill="#E8B86D" stroke="${INK}" stroke-width=".9"/>
    <circle cx="15.2" cy="5.6" r="1" fill="#F5EBDC"/>
  </svg>`,
  today: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 13A8.5 8.5 0 1 1 11 3.5a6.6 6.6 0 0 0 9.5 9.5Z"/></svg>`,
  insights: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16"/><path d="M7 16v-5"/><path d="M12 16V7"/><path d="M17 16v-8"/></svg>`,
  history: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
  settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="17" x2="20" y2="17"/><circle cx="9" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>`,
  chevronLeft: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
  chevronRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`,
  backspace: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Z"/><line x1="18" y1="9" x2="12" y2="15"/><line x1="12" y1="9" x2="18" y2="15"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`,
  edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  upload: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`,
  repeat: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  undo: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6.36 2.64L3 13"/></svg>`,
  shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg>`,
  calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`
};

export const DREAMY_COLORS = [
  '#E8B86D', // Hearth Gold
  '#D67D4F', // Fox Cinnamon
  '#88C496', // Potion Mint
  '#8FB4DC', // Mana Blue
  '#D87A88', // Wax Seal Rose
  '#C49ED8', // Twilight Plum
  '#D9A773', // Tavern Oak
  '#9BC8B9', // Herb Sage
  '#E2A59B', // Sunset Peach
  '#B7A6BD'  // Dusty Moon
];

export const DEFAULT_CATEGORIES = [
  { id: 'food', name: 'Food', icon: 'utensils', color: '#D67D4F', order: 0 },
  { id: 'coffee', name: 'Coffee/Snacks', icon: 'coffee', color: '#D9A773', order: 1 },
  { id: 'transport', name: 'Transport', icon: 'car', color: '#8FB4DC', order: 2 },
  { id: 'groceries', name: 'Groceries', icon: 'basket', color: '#88C496', order: 3 },
  { id: 'shopping', name: 'Shopping', icon: 'bag', color: '#E2A59B', order: 4 },
  { id: 'bills', name: 'Bills', icon: 'receipt', color: '#D87A88', order: 5 },
  { id: 'entertainment', name: 'Entertainment', icon: 'sparkles', color: '#C49ED8', order: 6 },
  { id: 'health', name: 'Health', icon: 'heart', color: '#9BC8B9', order: 7 },
  { id: 'other', name: 'Other', icon: 'moon', color: '#E8B86D', order: 8 }
];

export const DEFAULT_PRESETS = [
  { id: 'preset-kopi', name: 'Kopi', amount: 25000, categoryId: 'coffee', icon: 'coffee', note: 'Kopi', order: 0 },
  { id: 'preset-makan', name: 'Makan', amount: 35000, categoryId: 'food', icon: 'utensils', note: 'Makan', order: 1 },
  { id: 'preset-parkir', name: 'Parkir', amount: 5000, categoryId: 'transport', icon: 'parking', note: 'Parkir', order: 2 },
  { id: 'preset-ojek', name: 'Ojek', amount: 18000, categoryId: 'transport', icon: 'broom', note: 'Ojek', order: 3 }
];

export function getCategoryIcon(iconKey) {
  return CATEGORY_ICONS[iconKey] || CATEGORY_ICONS.moon;
}
