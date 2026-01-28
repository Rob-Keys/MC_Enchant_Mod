import { randomUUID } from 'crypto';

/**
 * Generate UUIDs for manifest.json files
 * Run with: npm run uuid
 */

console.log('='.repeat(60));
console.log('Generated UUIDs for Minecraft Bedrock Add-On Manifests');
console.log('='.repeat(60));
console.log('');
console.log('Behavior Pack:');
console.log(`  Header UUID:        ${randomUUID()}`);
console.log(`  Data Module UUID:   ${randomUUID()}`);
console.log(`  Script Module UUID: ${randomUUID()}`);
console.log('');
console.log('Resource Pack:');
console.log(`  Header UUID:        ${randomUUID()}`);
console.log(`  Resources UUID:     ${randomUUID()}`);
console.log('');
console.log('='.repeat(60));
console.log('Remember: Never reuse UUIDs between different packs!');
console.log('The BP dependencies should reference the RP header UUID.');
console.log('='.repeat(60));
