import { Entity, ItemStack, Player, EquipmentSlot } from '@minecraft/server';
import { BaseEnchantment, ItemEnchantmentData } from '../enchantments';
import { LifestealEnchantment } from '../enchantments/Lifesteal';
import { FrostAspectEnchantment } from '../enchantments/FrostAspect';
import { ThunderStrikeEnchantment } from '../enchantments/ThunderStrike';
import { CONFIG } from '../config';
import { log, logError } from '../utils/logger';

/**
 * Singleton manager for all custom enchantments
 * Handles registration, application, and processing of enchantment effects
 */
export class EnchantmentManager {
  private static instance: EnchantmentManager;
  private enchantments: Map<string, BaseEnchantment> = new Map();
  private initialized = false;

  private constructor() {}

  /**
   * Get the singleton instance of EnchantmentManager
   */
  static getInstance(): EnchantmentManager {
    if (!EnchantmentManager.instance) {
      EnchantmentManager.instance = new EnchantmentManager();
    }
    return EnchantmentManager.instance;
  }

  /**
   * Initialize the enchantment system and register all enchantments
   */
  initialize(): void {
    if (this.initialized) {
      log('EnchantmentManager already initialized');
      return;
    }

    // Register all built-in enchantments
    this.registerEnchantment(new LifestealEnchantment());
    this.registerEnchantment(new FrostAspectEnchantment());
    this.registerEnchantment(new ThunderStrikeEnchantment());

    this.initialized = true;
    log(`EnchantmentManager initialized with ${this.enchantments.size} enchantments`);
  }

  /**
   * Register a new enchantment type
   * @param enchantment - The enchantment to register
   */
  registerEnchantment(enchantment: BaseEnchantment): void {
    if (this.enchantments.has(enchantment.id)) {
      log(`Warning: Overwriting existing enchantment ${enchantment.id}`);
    }
    this.enchantments.set(enchantment.id, enchantment);
    log(`Registered enchantment: ${enchantment.name} (${enchantment.id})`);
  }

  /**
   * Get an enchantment by its ID
   * @param id - The enchantment identifier
   */
  getEnchantment(id: string): BaseEnchantment | undefined {
    return this.enchantments.get(id);
  }

  /**
   * Get the total number of registered enchantments
   */
  getEnchantmentCount(): number {
    return this.enchantments.size;
  }

  /**
   * Get all registered enchantments
   */
  getAllEnchantments(): BaseEnchantment[] {
    return Array.from(this.enchantments.values());
  }

  /**
   * Get all enchantments that can be applied to a specific item
   * @param itemTypeId - The item type identifier
   */
  getApplicableEnchantments(itemTypeId: string): BaseEnchantment[] {
    return this.getAllEnchantments().filter((e) => e.canApplyTo(itemTypeId));
  }

  /**
   * Process a hit event for all custom enchantments on the weapon
   * @param attacker - The attacking player
   * @param target - The entity that was hit
   * @param item - The weapon used
   */
  processHit(attacker: Player, target: Entity, item: ItemStack): void {
    const enchantData = this.getItemEnchantments(item);

    for (const [enchantId, level] of enchantData) {
      const enchantment = this.enchantments.get(enchantId);
      if (enchantment) {
        try {
          enchantment.onHit(attacker, target, item, level);
        } catch (error) {
          logError(`Error processing ${enchantId} onHit`, error as Error);
        }
      }
    }
  }

  /**
   * Process an item use event for all custom enchantments
   * @param player - The player using the item
   * @param item - The item being used
   */
  processUse(player: Player, item: ItemStack): void {
    const enchantData = this.getItemEnchantments(item);

    for (const [enchantId, level] of enchantData) {
      const enchantment = this.enchantments.get(enchantId);
      if (enchantment) {
        try {
          enchantment.onUse(player, item, level);
        } catch (error) {
          logError(`Error processing ${enchantId} onUse`, error as Error);
        }
      }
    }
  }

  /**
   * Process tick events for equipped enchantments
   * @param player - The player to check
   */
  processTick(player: Player): void {
    const equipment = player.getComponent('equippable');
    if (!equipment) return;

    // Check mainhand item
    const mainhand = equipment.getEquipment(EquipmentSlot.Mainhand);
    if (mainhand) {
      const enchantData = this.getItemEnchantments(mainhand);
      for (const [enchantId, level] of enchantData) {
        const enchantment = this.enchantments.get(enchantId);
        if (enchantment) {
          try {
            enchantment.onTick(player, mainhand, level);
          } catch (error) {
            logError(`Error processing ${enchantId} onTick`, error as Error);
          }
        }
      }
    }
  }

  /**
   * Apply a custom enchantment to an item
   * @param item - The item to enchant
   * @param enchantmentId - The enchantment to apply
   * @param level - The enchantment level
   * @returns Success status and message
   */
  applyEnchantment(
    item: ItemStack,
    enchantmentId: string,
    level: number
  ): { success: boolean; message: string } {
    const enchantment = this.enchantments.get(enchantmentId);

    if (!enchantment) {
      return { success: false, message: `Unknown enchantment: ${enchantmentId}` };
    }

    if (!enchantment.canApplyTo(item.typeId)) {
      return { success: false, message: `${enchantment.name} cannot be applied to ${item.typeId}` };
    }

    if (level < 1 || level > enchantment.maxLevel) {
      return {
        success: false,
        message: `Invalid level ${level}. Must be between 1 and ${enchantment.maxLevel}`,
      };
    }

    // Get existing enchantments
    const existingEnchants = this.getItemEnchantments(item);

    // Check compatibility
    for (const [existingId] of existingEnchants) {
      if (!enchantment.isCompatibleWith(existingId)) {
        const existing = this.enchantments.get(existingId);
        return {
          success: false,
          message: `${enchantment.name} is incompatible with ${existing?.name ?? existingId}`,
        };
      }
    }

    // Apply the enchantment
    existingEnchants.set(enchantmentId, level);
    this.setItemEnchantments(item, existingEnchants);

    return { success: true, message: `Applied ${enchantment.name} ${level}` };
  }

  /**
   * Remove a custom enchantment from an item
   * @param item - The item to modify
   * @param enchantmentId - The enchantment to remove
   */
  removeEnchantment(item: ItemStack, enchantmentId: string): boolean {
    const enchantData = this.getItemEnchantments(item);

    if (!enchantData.has(enchantmentId)) {
      return false;
    }

    enchantData.delete(enchantmentId);
    this.setItemEnchantments(item, enchantData);
    return true;
  }

  /**
   * Get all custom enchantments on an item
   * @param item - The item to check
   * @returns Map of enchantment ID to level
   */
  getItemEnchantments(item: ItemStack): Map<string, number> {
    const enchants = new Map<string, number>();

    try {
      const enchantJson = item.getDynamicProperty(CONFIG.PROPERTIES.CUSTOM_ENCHANTS) as
        | string
        | undefined;

      if (enchantJson) {
        const data: ItemEnchantmentData = JSON.parse(enchantJson);
        for (const [id, level] of Object.entries(data)) {
          enchants.set(id, level);
        }
      }
    } catch (error) {
      // No custom enchants or parse error - return empty map
    }

    return enchants;
  }

  /**
   * Set all custom enchantments on an item
   * @param item - The item to modify
   * @param enchants - Map of enchantment ID to level
   */
  private setItemEnchantments(item: ItemStack, enchants: Map<string, number>): void {
    const data: ItemEnchantmentData = {};

    for (const [id, level] of enchants) {
      data[id] = level;
    }

    if (Object.keys(data).length > 0) {
      item.setDynamicProperty(CONFIG.PROPERTIES.CUSTOM_ENCHANTS, JSON.stringify(data));
    } else {
      item.setDynamicProperty(CONFIG.PROPERTIES.CUSTOM_ENCHANTS, undefined);
    }
  }
}
