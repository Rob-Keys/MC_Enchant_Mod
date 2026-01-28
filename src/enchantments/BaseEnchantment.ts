import { Entity, ItemStack, Player } from '@minecraft/server';
import { EnchantmentConfig } from './types';

/**
 * Abstract base class for all custom enchantments
 * Extend this class to create new enchantment types
 */
export abstract class BaseEnchantment {
  /** Unique identifier for the enchantment */
  readonly id: string;

  /** Display name */
  readonly name: string;

  /** Description of the enchantment effect */
  readonly description: string;

  /** Maximum enchantment level */
  readonly maxLevel: number;

  /** Item types this enchantment can be applied to */
  readonly applicableItems: string[];

  /** Enchantments that conflict with this one */
  readonly incompatibleWith: string[];

  constructor(config: EnchantmentConfig) {
    this.id = config.id;
    this.name = config.name;
    this.description = config.description;
    this.maxLevel = config.maxLevel;
    this.applicableItems = config.applicableItems;
    this.incompatibleWith = config.incompatibleWith;
  }

  /**
   * Called when a player hits an entity with an item that has this enchantment
   * @param attacker - The player who attacked
   * @param target - The entity that was hit
   * @param item - The item used in the attack
   * @param level - The enchantment level
   */
  abstract onHit(attacker: Player, target: Entity, item: ItemStack, level: number): void;

  /**
   * Called when a player uses an item with this enchantment
   * @param player - The player using the item
   * @param item - The item being used
   * @param level - The enchantment level
   */
  abstract onUse(player: Player, item: ItemStack, level: number): void;

  /**
   * Called every tick while a player has this enchantment equipped
   * @param player - The player with the equipped item
   * @param item - The enchanted item
   * @param level - The enchantment level
   */
  abstract onTick(player: Player, item: ItemStack, level: number): void;

  /**
   * Check if this enchantment can be applied to a specific item type
   * @param itemTypeId - The item's type identifier
   * @returns True if the enchantment can be applied
   */
  canApplyTo(itemTypeId: string): boolean {
    // "all" means it can be applied to any item
    if (this.applicableItems.includes('all')) {
      return true;
    }

    // Check for exact match
    if (this.applicableItems.includes(itemTypeId)) {
      return true;
    }

    // Check for category matches (e.g., "minecraft:*_sword")
    for (const pattern of this.applicableItems) {
      if (pattern.includes('*')) {
        const regex = new RegExp('^' + pattern.replace(/\*/g, '.*') + '$');
        if (regex.test(itemTypeId)) {
          return true;
        }
      }
    }

    return false;
  }

  /**
   * Check if this enchantment is compatible with another enchantment
   * @param enchantmentId - The ID of the other enchantment
   * @returns True if the enchantments can be combined
   */
  isCompatibleWith(enchantmentId: string): boolean {
    return !this.incompatibleWith.includes(enchantmentId);
  }

  /**
   * Get the effect strength multiplier based on enchantment level
   * @param level - The enchantment level
   * @returns A multiplier for effect strength (1.0 at level 1)
   */
  protected getLevelMultiplier(level: number): number {
    return 1 + (level - 1) * 0.5;
  }
}
