/**
 * Enchant Mod - Custom Enchantments for Minecraft Bedrock
 *
 * Main entry point for the scripting module.
 * This file initializes the enchantment system and registers all event handlers.
 */

import { world, system, EquipmentSlot, Player } from '@minecraft/server';
import { EnchantmentManager } from './systems/EnchantmentManager';
import { registerEvents } from './events';
import { CONFIG } from './config';
import { log, broadcast } from './utils/logger';

// Store manager reference for tick processing
let enchantmentManager: EnchantmentManager;

/**
 * Initialize the mod after the world has loaded
 * Script API v2 executes before world load, so we wait for initialization
 */
system.runTimeout(() => {
  log('Enchant Mod initializing...');

  try {
    // Initialize the enchantment manager (singleton)
    enchantmentManager = EnchantmentManager.getInstance();
    enchantmentManager.initialize();

    // Register all event handlers
    registerEvents(enchantmentManager);

    log(`Enchant Mod v${CONFIG.VERSION} loaded successfully!`);

    // Notify players in world
    const playerCount = world.getAllPlayers().length;
    if (playerCount > 0) {
      broadcast(`Loaded ${enchantmentManager.getEnchantmentCount()} custom enchantments`);
    }
  } catch (error) {
    console.error('[Enchant Mod] Failed to initialize:', error);
  }
}, 20); // Wait 1 second (20 ticks) for world to be ready

/**
 * Main game loop - processes tick-based enchantment effects
 * Runs every TICK_INTERVAL ticks (default: once per second)
 */
system.runInterval(() => {
  if (!enchantmentManager) {
    return; // Not initialized yet
  }

  // Process tick-based enchantments for all players
  for (const player of world.getAllPlayers()) {
    try {
      enchantmentManager.processTick(player);
    } catch (error) {
      // Silently ignore tick errors to prevent spam
    }
  }
}, CONFIG.TICK_INTERVAL);

/**
 * Debug command handler using chat
 * Players can use !enchant commands for testing
 */
world.beforeEvents.chatSend.subscribe((event) => {
  const { sender, message } = event;

  // Check for enchant mod commands
  if (!message.startsWith('!enchant')) {
    return;
  }

  event.cancel = true; // Don't send the command to chat

  const args = message.split(' ').slice(1);
  const command = args[0]?.toLowerCase();

  system.run(() => {
    handleCommand(sender, command, args.slice(1));
  });
});

/**
 * Handle enchant mod commands
 */
function handleCommand(player: Player, command: string | undefined, args: string[]): void {
  if (!enchantmentManager) {
    player.sendMessage('[Enchant Mod] Not initialized yet!');
    return;
  }

  switch (command) {
    case 'list':
      // List all available enchantments
      const enchantments = enchantmentManager.getAllEnchantments();
      player.sendMessage('[Enchant Mod] Available enchantments:');
      for (const e of enchantments) {
        player.sendMessage(`  - ${e.name} (max level ${e.maxLevel}): ${e.description}`);
      }
      break;

    case 'apply':
      // Apply enchantment to held item
      // Usage: !enchant apply <enchantment_id> <level>
      if (args.length < 2) {
        player.sendMessage('[Enchant Mod] Usage: !enchant apply <enchantment_id> <level>');
        player.sendMessage('[Enchant Mod] Example: !enchant apply enchant_mod:lifesteal 2');
        break;
      }

      const enchantId = args[0];
      const level = parseInt(args[1], 10);

      if (isNaN(level)) {
        player.sendMessage('[Enchant Mod] Level must be a number');
        break;
      }

      const equipment = player.getComponent('equippable');
      if (!equipment) {
        player.sendMessage('[Enchant Mod] Could not access equipment');
        break;
      }

      const mainhand = equipment.getEquipment(EquipmentSlot.Mainhand);
      if (!mainhand) {
        player.sendMessage('[Enchant Mod] You must be holding an item');
        break;
      }

      const result = enchantmentManager.applyEnchantment(mainhand, enchantId, level);
      player.sendMessage(`[Enchant Mod] ${result.message}`);

      // Update the item in the player's hand
      if (result.success) {
        equipment.setEquipment(EquipmentSlot.Mainhand, mainhand);
      }
      break;

    case 'remove':
      // Remove enchantment from held item
      // Usage: !enchant remove <enchantment_id>
      if (args.length < 1) {
        player.sendMessage('[Enchant Mod] Usage: !enchant remove <enchantment_id>');
        break;
      }

      const removeId = args[0];
      const removeEquip = player.getComponent('equippable');
      if (!removeEquip) {
        player.sendMessage('[Enchant Mod] Could not access equipment');
        break;
      }

      const removeItem = removeEquip.getEquipment(EquipmentSlot.Mainhand);
      if (!removeItem) {
        player.sendMessage('[Enchant Mod] You must be holding an item');
        break;
      }

      if (enchantmentManager.removeEnchantment(removeItem, removeId)) {
        removeEquip.setEquipment(EquipmentSlot.Mainhand, removeItem);
        player.sendMessage('[Enchant Mod] Enchantment removed');
      } else {
        player.sendMessage('[Enchant Mod] Item does not have that enchantment');
      }
      break;

    case 'info':
      // Show enchantments on held item
      const infoEquip = player.getComponent('equippable');
      if (!infoEquip) {
        player.sendMessage('[Enchant Mod] Could not access equipment');
        break;
      }

      const infoItem = infoEquip.getEquipment(EquipmentSlot.Mainhand);
      if (!infoItem) {
        player.sendMessage('[Enchant Mod] You must be holding an item');
        break;
      }

      const itemEnchants = enchantmentManager.getItemEnchantments(infoItem);
      if (itemEnchants.size === 0) {
        player.sendMessage('[Enchant Mod] This item has no custom enchantments');
      } else {
        player.sendMessage('[Enchant Mod] Custom enchantments:');
        for (const [id, lvl] of itemEnchants) {
          const e = enchantmentManager.getEnchantment(id);
          player.sendMessage(`  - ${e?.name ?? id} ${lvl}`);
        }
      }
      break;

    case 'help':
    default:
      player.sendMessage('[Enchant Mod] Commands:');
      player.sendMessage('  !enchant list - Show all enchantments');
      player.sendMessage('  !enchant apply <id> <level> - Apply enchantment to held item');
      player.sendMessage('  !enchant remove <id> - Remove enchantment from held item');
      player.sendMessage('  !enchant info - Show enchantments on held item');
      break;
  }
}

