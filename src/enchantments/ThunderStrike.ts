import { Entity, ItemStack, Player } from '@minecraft/server';
import { BaseEnchantment } from './BaseEnchantment';
import { CONFIG } from '../config';
import { log } from '../utils/logger';

/**
 * Thunder Strike Enchantment
 * Chance to strike enemies with lightning on hit
 */
export class ThunderStrikeEnchantment extends BaseEnchantment {
  /** Base chance to trigger lightning (10%) */
  private static readonly BASE_CHANCE = 0.1;

  /** Additional chance per level */
  private static readonly CHANCE_PER_LEVEL = 0.05;

  constructor() {
    super({
      id: CONFIG.ENCHANTMENTS.THUNDER_STRIKE,
      name: 'Thunder Strike',
      description: 'Chance to strike enemies with lightning',
      maxLevel: 5,
      applicableItems: [
        'minecraft:diamond_sword',
        'minecraft:netherite_sword',
        'minecraft:iron_sword',
        'minecraft:trident',
      ],
      incompatibleWith: [],
    });
  }

  onHit(attacker: Player, target: Entity, _item: ItemStack, level: number): void {
    // Calculate trigger chance based on level
    const chance =
      ThunderStrikeEnchantment.BASE_CHANCE + (level - 1) * ThunderStrikeEnchantment.CHANCE_PER_LEVEL;

    // Roll for lightning strike
    if (Math.random() > chance) {
      return; // No strike this time
    }

    log(`Thunder Strike: Lightning triggered! (${(chance * 100).toFixed(0)}% chance)`);

    // Spawn lightning at target location
    try {
      const loc = target.location;

      // Use dimension to spawn lightning bolt entity
      target.dimension.spawnEntity('minecraft:lightning_bolt', {
        x: loc.x,
        y: loc.y,
        z: loc.z,
      });

      log(`Thunder Strike: Spawned lightning at ${loc.x.toFixed(1)}, ${loc.y.toFixed(1)}, ${loc.z.toFixed(1)}`);

      // Send feedback to player
      attacker.sendMessage(`Thunder Strike!`);
    } catch (error) {
      log(`Thunder Strike: Failed to spawn lightning - ${error}`);
    }
  }

  onUse(_player: Player, _item: ItemStack, _level: number): void {
    // No use effect
  }

  onTick(_player: Player, _item: ItemStack, _level: number): void {
    // No passive effect
  }
}
