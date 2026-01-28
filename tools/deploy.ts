import { existsSync, cpSync, rmSync, mkdirSync } from 'fs';
import { join } from 'path';
import { config } from 'dotenv';

config();

/**
 * Deploy the add-on to Minecraft's development packs folder
 * This allows for rapid testing without repackaging
 *
 * Run with: npm run deploy
 */

const PROJECT_NAME = process.env.PROJECT_NAME || 'enchant_mod';
const MINECRAFT_PRODUCT = process.env.MINECRAFT_PRODUCT || 'BedrockUWP';
const CUSTOM_PATH = process.env.CUSTOM_DEPLOYMENT_PATH || '';

/**
 * Get the path to the com.mojang folder based on platform and product
 */
function getComMojangPath(): string {
  const platform = process.platform;

  // Use custom path if specified
  if (MINECRAFT_PRODUCT === 'Custom' && CUSTOM_PATH) {
    return CUSTOM_PATH;
  }

  if (platform === 'win32') {
    // Windows - Microsoft Store version
    const localAppData = process.env.LOCALAPPDATA || '';
    const packageName =
      MINECRAFT_PRODUCT === 'PreviewUWP'
        ? 'Microsoft.MinecraftWindowsBeta_8wekyb3d8bbwe'
        : 'Microsoft.MinecraftUWP_8wekyb3d8bbwe';
    return join(localAppData, 'Packages', packageName, 'LocalState', 'games', 'com.mojang');
  }

  if (platform === 'darwin') {
    // macOS - mcpelauncher (third-party launcher)
    const home = process.env.HOME || '';
    return join(home, 'Library', 'Application Support', 'mcpelauncher', 'games', 'com.mojang');
  }

  if (platform === 'linux') {
    // Linux - mcpelauncher
    const home = process.env.HOME || '';
    return join(home, '.local', 'share', 'mcpelauncher', 'games', 'com.mojang');
  }

  throw new Error(`Unsupported platform: ${platform}`);
}

/**
 * Deploy behavior and resource packs to development folders
 */
function deploy(): void {
  console.log('Deploying Enchant Mod to Minecraft...');
  console.log('');

  let comMojangPath: string;

  try {
    comMojangPath = getComMojangPath();
  } catch (error) {
    console.error((error as Error).message);
    console.log('');
    console.log('To deploy manually, copy the packs to your Minecraft development folders:');
    console.log('  - behavior_packs/enchant_mod_BP -> development_behavior_packs/');
    console.log('  - resource_packs/enchant_mod_RP -> development_resource_packs/');
    process.exit(1);
  }

  if (!existsSync(comMojangPath)) {
    console.error(`com.mojang folder not found at: ${comMojangPath}`);
    console.log('');
    console.log('Make sure Minecraft is installed, or set CUSTOM_DEPLOYMENT_PATH in .env');
    process.exit(1);
  }

  // Define source and destination paths
  const bpSource = 'behavior_packs/enchant_mod_BP';
  const rpSource = 'resource_packs/enchant_mod_RP';

  const devBP = join(comMojangPath, 'development_behavior_packs', `${PROJECT_NAME}_BP`);
  const devRP = join(comMojangPath, 'development_resource_packs', `${PROJECT_NAME}_RP`);

  // Verify source packs exist
  if (!existsSync(bpSource)) {
    console.error(`Behavior pack not found at: ${bpSource}`);
    console.log('Run "npm run build" first to compile the TypeScript');
    process.exit(1);
  }

  if (!existsSync(rpSource)) {
    console.error(`Resource pack not found at: ${rpSource}`);
    process.exit(1);
  }

  // Verify scripts are compiled
  const scriptsPath = join(bpSource, 'scripts', 'main.js');
  if (!existsSync(scriptsPath)) {
    console.error('Scripts not compiled! Run "npm run build" first.');
    process.exit(1);
  }

  // Clean existing deployments
  console.log('Cleaning existing deployments...');

  if (existsSync(devBP)) {
    rmSync(devBP, { recursive: true });
    console.log(`  Removed: ${devBP}`);
  }

  if (existsSync(devRP)) {
    rmSync(devRP, { recursive: true });
    console.log(`  Removed: ${devRP}`);
  }

  // Create parent directories if needed
  const devBPParent = join(comMojangPath, 'development_behavior_packs');
  const devRPParent = join(comMojangPath, 'development_resource_packs');

  if (!existsSync(devBPParent)) {
    mkdirSync(devBPParent, { recursive: true });
  }

  if (!existsSync(devRPParent)) {
    mkdirSync(devRPParent, { recursive: true });
  }

  // Copy packs
  console.log('');
  console.log('Copying packs...');

  cpSync(bpSource, devBP, { recursive: true });
  console.log(`  BP: ${devBP}`);

  cpSync(rpSource, devRP, { recursive: true });
  console.log(`  RP: ${devRP}`);

  console.log('');
  console.log('Deployment complete!');
  console.log('');
  console.log('To test in Minecraft:');
  console.log('  1. Open Minecraft Bedrock Edition');
  console.log('  2. Create or edit a world');
  console.log('  3. Go to Behavior Packs and activate "Enchant Mod"');
  console.log('  4. Go to Resource Packs and activate "Enchant Mod Resources"');
  console.log('  5. Enable "Beta APIs" in Experiments');
  console.log('  6. Enter the world and use !enchant help');
}

deploy();
