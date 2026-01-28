import archiver from 'archiver';
import { createWriteStream, existsSync, mkdirSync, readFileSync } from 'fs';
import { join } from 'path';

/**
 * Create a distributable .mcaddon file
 * This packages both behavior and resource packs for easy installation
 *
 * Run with: npm run package
 */

// Read version from package.json
const packageJson = JSON.parse(readFileSync('package.json', 'utf-8'));
const version = packageJson.version || '1.0.0';

const distDir = 'dist';
const bpSource = 'behavior_packs/enchant_mod_BP';
const rpSource = 'resource_packs/enchant_mod_RP';

/**
 * Create the .mcaddon archive
 */
async function createMcaddon(): Promise<void> {
  console.log('Creating Enchant Mod package...');
  console.log('');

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

  // Create dist directory
  if (!existsSync(distDir)) {
    mkdirSync(distDir, { recursive: true });
    console.log(`Created: ${distDir}/`);
  }

  // Define output file
  const outputPath = join(distDir, `enchant_mod_v${version}.mcaddon`);

  console.log('Packaging...');

  // Create write stream
  const output = createWriteStream(outputPath);

  // Create archive with maximum compression
  const archive = archiver('zip', {
    zlib: { level: 9 },
  });

  // Handle archive events
  return new Promise((resolve, reject) => {
    output.on('close', () => {
      const sizeKB = (archive.pointer() / 1024).toFixed(2);
      console.log('');
      console.log('Package created successfully!');
      console.log(`  File: ${outputPath}`);
      console.log(`  Size: ${sizeKB} KB`);
      console.log('');
      console.log('Installation instructions:');
      console.log('  1. Transfer the .mcaddon file to a device with Minecraft');
      console.log('  2. Double-click or open the file with Minecraft');
      console.log('  3. Minecraft will automatically import both packs');
      console.log('  4. Create a world and enable the packs');
      console.log('  5. Enable "Beta APIs" in Experiments');
      console.log('');
      console.log('For Xbox:');
      console.log('  - Import on Windows/mobile device first');
      console.log('  - Use Realms or cloud sync to transfer the world');
      resolve();
    });

    archive.on('error', (err) => {
      console.error('Archive error:', err);
      reject(err);
    });

    archive.on('warning', (err) => {
      if (err.code === 'ENOENT') {
        console.warn('Archive warning:', err);
      } else {
        reject(err);
      }
    });

    // Pipe archive to output
    archive.pipe(output);

    // Add behavior pack
    // Note: The folder name inside the archive should match the pack name
    archive.directory(bpSource, 'enchant_mod_BP');
    console.log(`  Added: ${bpSource}`);

    // Add resource pack
    archive.directory(rpSource, 'enchant_mod_RP');
    console.log(`  Added: ${rpSource}`);

    // Finalize archive
    archive.finalize();
  });
}

// Run the packager
createMcaddon().catch((error) => {
  console.error('Failed to create package:', error);
  process.exit(1);
});
