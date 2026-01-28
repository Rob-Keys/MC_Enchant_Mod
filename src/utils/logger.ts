import { world } from '@minecraft/server';
import { CONFIG } from '../config';

/**
 * Log a debug message to the console
 * Only logs if DEBUG mode is enabled in config
 */
export function log(message: string): void {
  if (CONFIG.DEBUG) {
    console.warn(`[Enchant Mod] ${message}`);
  }
}

/**
 * Log an error message to the console
 * Always logs regardless of DEBUG setting
 */
export function logError(message: string, error?: Error): void {
  console.error(`[Enchant Mod ERROR] ${message}`);
  if (error) {
    console.error(error.stack ?? error.message);
  }
}

/**
 * Broadcast a message to all players in the world
 */
export function broadcast(message: string): void {
  world.sendMessage(`[Enchant Mod] ${message}`);
}

/**
 * Send a message to a specific player by name
 */
export function sendToPlayer(playerName: string, message: string): void {
  const player = world.getAllPlayers().find((p) => p.name === playerName);
  if (player) {
    player.sendMessage(`[Enchant Mod] ${message}`);
  }
}
