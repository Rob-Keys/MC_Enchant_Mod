import { Entity, ItemStack, Player } from '@minecraft/server';

/**
 * Configuration for defining a custom enchantment
 */
export interface EnchantmentConfig {
  /** Unique identifier for the enchantment (e.g., "enchant_mod:lifesteal") */
  id: string;

  /** Display name of the enchantment */
  name: string;

  /** Description of what the enchantment does */
  description: string;

  /** Maximum level this enchantment can reach */
  maxLevel: number;

  /** Item type IDs this enchantment can be applied to */
  applicableItems: string[];

  /** Enchantment IDs that cannot be combined with this one */
  incompatibleWith: string[];
}

/**
 * Data stored on items for custom enchantments
 */
export interface ItemEnchantmentData {
  [enchantmentId: string]: number;
}

/**
 * Context provided to enchantment effect handlers
 */
export interface EnchantmentContext {
  /** The player using the enchanted item */
  player: Player;

  /** The enchanted item */
  item: ItemStack;

  /** The enchantment level */
  level: number;
}

/**
 * Context for hit-based enchantment effects
 */
export interface HitContext extends EnchantmentContext {
  /** The entity that was hit */
  target: Entity;

  /** Amount of damage dealt (if available) */
  damage?: number;
}

/**
 * Result of applying an enchantment to an item
 */
export interface ApplyEnchantmentResult {
  success: boolean;
  message: string;
}
