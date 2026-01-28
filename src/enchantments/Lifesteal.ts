import { Entity, ItemStack, Player } from '@minecraft/server';
import { BaseEnchantment } from './BaseEnchantment';
import { CONFIG } from '../config';
import { log } from '../utils/logger';

/**
 * Lifesteal Enchantment
 * Heals the attacker for a portion of damage dealt
 */
export class LifestealEnchantment extends BaseEnchantment {
  /** Base heal amount per level */
  private static readonly BASE_HEAL = 1;

  constructor() {
    super({
      id: CONFIG.ENCHANTMENTS.LIFESTEAL,
      name: 'Lifesteal',
      description: 'Heals the attacker for a portion of damage dealt',
      maxLevel: 3,
      applicableItems: [
        'minecraft:diamond_sword',
        'minecraft:netherite_sword',
        'minecraft:iron_sword',
        'minecraft:golden_sword',
        'minecraft:stone_sword',
        'minecraft:wooden_sword',
        'minecraft:diamond_axe',
        'minecraft:netherite_axe',
        'minecraft:iron_axe',
      ],
      incompatibleWith: [CONFIG.ENCHANTMENTS.VAMPIRIC],
    });
  }

  onHit(attacker: Player, _target: Entity, _item: ItemStack, level: number): void {
    // Calculate heal amount based on level
    const healAmount = LifestealEnchantment.BASE_HEAL * this.getLevelMultiplier(level);

    // Get health component
    const health = attacker.getComponent('health');
    if (!health) {
      log('Lifesteal: Could not get health component');
      return;
    }

    // Calculate new health, capped at max
    const currentHealth = health.currentValue;
    const maxHealth = health.effectiveMax;
    const newHealth = Math.min(currentHealth + healAmount, maxHealth);

    // Only heal if we're not already at max health
    if (newHealth > currentHealth) {
      health.setCurrentValue(newHealth);

      log(`Lifesteal: Healed ${attacker.name} for ${healAmount.toFixed(1)} HP`);

      // Spawn heart particle effect at player location
      try {
        attacker.dimension.spawnParticle('minecraft:heart_particle', {
          x: attacker.location.x,
          y: attacker.location.y + 1.5,
          z: attacker.location.z,
        });
      } catch {
        // Particle spawning can fail in some scenarios, ignore
      }
    }
  }

  onUse(_player: Player, _item: ItemStack, _level: number): void {
    // Lifesteal has no effect on item use
  }

  onTick(_player: Player, _item: ItemStack, _level: number): void {
    // Lifesteal has no passive tick effect
  }
}
