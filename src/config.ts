/**
 * Configuration constants for the Enchant Mod
 */
export const CONFIG = {
  /** Mod version */
  VERSION: '1.0.0',

  /** Enable debug logging */
  DEBUG: true,

  /** Main game loop tick interval (20 ticks = 1 second) */
  TICK_INTERVAL: 20,

  /** Maximum enchantment level for custom enchantments */
  MAX_ENCHANTMENT_LEVEL: 5,

  /** Base chance for enchantment effects to trigger (0.0 - 1.0) */
  ENCHANT_CHANCE_BASE: 0.1,

  /** Custom enchantment identifiers */
  ENCHANTMENTS: {
    LIFESTEAL: 'enchant_mod:lifesteal',
    FROST_ASPECT: 'enchant_mod:frost_aspect',
    THUNDER_STRIKE: 'enchant_mod:thunder_strike',
    VAMPIRIC: 'enchant_mod:vampiric',
  },

  /** Dynamic property keys for storing enchantment data */
  PROPERTIES: {
    CUSTOM_ENCHANTS: 'enchant_mod:custom_enchants',
    PLAYER_DATA: 'enchant_mod:player_data',
  },
} as const;

/** Type for enchantment IDs */
export type EnchantmentId = (typeof CONFIG.ENCHANTMENTS)[keyof typeof CONFIG.ENCHANTMENTS];
