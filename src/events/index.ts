import { world, Player, EquipmentSlot } from '@minecraft/server';
import { EnchantmentManager } from '../systems/EnchantmentManager';
import { log } from '../utils/logger';

/**
 * Register all event handlers for the enchantment system
 * @param manager - The EnchantmentManager instance
 */
export function registerEvents(manager: EnchantmentManager): void {
  // Entity hurt event - triggers combat enchantments
  world.afterEvents.entityHurt.subscribe((event) => {
    const { damageSource, hurtEntity } = event;

    // Only process if a player caused the damage
    const attacker = damageSource.damagingEntity;
    if (!attacker || attacker.typeId !== 'minecraft:player') {
      return;
    }

    // Cast to Player type
    const player = attacker as Player;

    // Get the player's equipped weapon
    const equipment = player.getComponent('equippable');
    if (!equipment) {
      return;
    }

    const mainhand = equipment.getEquipment(EquipmentSlot.Mainhand);
    if (!mainhand) {
      return;
    }

    // Process hit enchantments
    manager.processHit(player, hurtEntity, mainhand);
  });

  // Item use event - triggers use-based enchantments
  world.afterEvents.itemUse.subscribe((event) => {
    const { source, itemStack } = event;

    // Only process player item uses
    if (source.typeId !== 'minecraft:player') {
      return;
    }

    const player = source as Player;
    manager.processUse(player, itemStack);
  });

  // Player spawn event - for logging and initialization
  world.afterEvents.playerSpawn.subscribe((event) => {
    const { player, initialSpawn } = event;

    if (initialSpawn) {
      log(`Player ${player.name} joined the world`);
      player.sendMessage(`[Enchant Mod] Welcome! ${manager.getEnchantmentCount()} custom enchantments available.`);
    }
  });

  // Player leave event - cleanup if needed
  world.afterEvents.playerLeave.subscribe((event) => {
    log(`Player ${event.playerName} left the world`);
  });

  log('Event handlers registered');
}
