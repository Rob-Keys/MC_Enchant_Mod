import { Entity, ItemStack, Player } from '@minecraft/server';
import { BaseEnchantment } from './BaseEnchantment';
import { CONFIG } from '../config';
import { log } from '../utils/logger';

/**
 * Frost Aspect Enchantment
 * Slows enemies on hit with a freezing effect
 */
export class FrostAspectEnchantment extends BaseEnchantment {
  /** Base slowness duration in seconds */
  private static readonly BASE_DURATION = 3;

  /** Slowness effect amplifier per level */
  private static readonly AMPLIFIER_PER_LEVEL = 1;

  constructor() {
    super({
      id: CONFIG.ENCHANTMENTS.FROST_ASPECT,
      name: 'Frost Aspect',
      description: 'Slows enemies on hit with a chilling effect',
      maxLevel: 3,
      applicableItems: [
        'minecraft:diamond_sword',
        'minecraft:netherite_sword',
        'minecraft:iron_sword',
        'minecraft:golden_sword',
        'minecraft:stone_sword',
        'minecraft:wooden_sword',
      ],
      // Frost Aspect is incompatible with Fire Aspect (vanilla)
      incompatibleWith: [],
    });
  }

  onHit(_attacker: Player, target: Entity, _item: ItemStack, level: number): void {
    // Calculate effect parameters
    const duration = FrostAspectEnchantment.BASE_DURATION * 20; // Convert to ticks
    const amplifier = Math.min(level * FrostAspectEnchantment.AMPLIFIER_PER_LEVEL - 1, 2);

    // Apply slowness effect to the target
    try {
      target.addEffect('slowness', duration, {
        amplifier: amplifier,
        showParticles: true,
      });

      log(`Frost Aspect: Applied Slowness ${amplifier + 1} to ${target.typeId} for ${duration / 20}s`);

      // Spawn snow particles around the target
      const loc = target.location;
      for (let i = 0; i < 5; i++) {
        const offset = {
          x: loc.x + (Math.random() - 0.5) * 2,
          y: loc.y + Math.random() * 2,
          z: loc.z + (Math.random() - 0.5) * 2,
        };
        try {
          target.dimension.spawnParticle('minecraft:basic_smoke_particle', offset);
        } catch {
          // Ignore particle errors
        }
      }
    } catch (error) {
      log(`Frost Aspect: Failed to apply effect - ${error}`);
    }
  }

  onUse(_player: Player, _item: ItemStack, _level: number): void {
    // No use effect
  }

  onTick(_player: Player, _item: ItemStack, _level: number): void {
    // No passive effect
  }
}
