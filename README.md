# Enchant Mod

Custom enchantments system for Minecraft Bedrock Edition.

## Features

- **Custom Enchantment Framework** - Easily create new enchantments with TypeScript
- **3 Built-in Enchantments:**
  - **Lifesteal** - Heals the attacker for a portion of damage dealt
  - **Frost Aspect** - Slows enemies on hit
  - **Thunder Strike** - Chance to strike enemies with lightning
- **In-game Commands** - Apply and manage enchantments with chat commands
- **Compatible with Xbox** - Package and transfer via Realms or file sharing

## Requirements

- Node.js 18.0.0 or higher
- Minecraft Bedrock Edition 1.21.0 or higher
- Beta APIs enabled in world settings

## Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/enchant_mod.git
   cd enchant_mod
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Build the project:
   ```bash
   npm run build
   ```

4. Create a distributable package:
   ```bash
   npm run package
   ```
   This creates `dist/enchant_mod_v1.0.0.mcaddon`

## Getting the Add-On to Xbox

To go from macOS to playing on Xbox, follow these steps:

### Option 1: Via Realms (Recommended)
1. Transfer the `.mcaddon` file to a Windows PC or iOS/Android device
2. Open the file with Minecraft to import
3. Create a world with the packs enabled
4. Upload the world to your Realm
5. Join from Xbox

### Option 2: Via Cloud Sync
1. Import on Windows 10/11 Minecraft
2. Create a world with the packs and enable cloud saves
3. The world should sync to your Xbox

### Option 3: Direct Transfer
1. Transfer `.mcaddon` to Xbox via OneDrive or USB
2. Use a file manager to open with Minecraft

## Development

### Commands

| Command | Description |
|---------|-------------|
| `npm run build` | Compile TypeScript to JavaScript |
| `npm run build:dev` | Build with source maps for debugging |
| `npm run build:watch` | Watch mode - auto-rebuild on changes |
| `npm run package` | Create `.mcaddon` for distribution |
| `npm run lint` | Check code for errors |
| `npm run typecheck` | Run TypeScript type checking |

### Project Structure

```
enchant_mod/
├── src/                        # TypeScript source code
│   ├── main.ts                 # Entry point
│   ├── config.ts               # Configuration constants
│   ├── enchantments/           # Enchantment implementations
│   │   ├── BaseEnchantment.ts  # Abstract base class
│   │   ├── Lifesteal.ts        # Lifesteal enchantment
│   │   ├── FrostAspect.ts      # Frost Aspect enchantment
│   │   └── ThunderStrike.ts    # Thunder Strike enchantment
│   ├── events/                 # Event handlers
│   ├── systems/                # Core systems
│   │   └── EnchantmentManager.ts
│   └── utils/                  # Utility functions
├── behavior_packs/             # Compiled behavior pack
├── resource_packs/             # Resource pack (textures, sounds)
├── tools/                      # Build and deployment scripts
└── dist/                       # Packaged .mcaddon files
```

## In-Game Usage

### Commands

Use these commands in-game chat (requires operator permissions):

| Command | Description |
|---------|-------------|
| `!enchant help` | Show all commands |
| `!enchant list` | List available enchantments |
| `!enchant apply <id> <level>` | Apply enchantment to held item |
| `!enchant remove <id>` | Remove enchantment from held item |
| `!enchant info` | Show enchantments on held item |

### Examples

```
!enchant apply enchant_mod:lifesteal 2
!enchant apply enchant_mod:frost_aspect 3
!enchant apply enchant_mod:thunder_strike 5
!enchant info
!enchant remove enchant_mod:lifesteal
```

## Adding New Enchantments

1. Create a new file in `src/enchantments/`:

```typescript
import { Entity, ItemStack, Player } from '@minecraft/server';
import { BaseEnchantment } from './BaseEnchantment';
import { CONFIG } from '../config';

export class MyEnchantment extends BaseEnchantment {
  constructor() {
    super({
      id: 'enchant_mod:my_enchantment',
      name: 'My Enchantment',
      description: 'Does something awesome',
      maxLevel: 3,
      applicableItems: ['minecraft:diamond_sword'],
      incompatibleWith: [],
    });
  }

  onHit(attacker: Player, target: Entity, item: ItemStack, level: number): void {
    // Your hit logic here
  }

  onUse(player: Player, item: ItemStack, level: number): void {
    // Your use logic here
  }

  onTick(player: Player, item: ItemStack, level: number): void {
    // Your tick logic here (runs every second while equipped)
  }
}
```

2. Register in `src/systems/EnchantmentManager.ts`:

```typescript
import { MyEnchantment } from '../enchantments/MyEnchantment';

// In the initialize() method:
this.registerEnchantment(new MyEnchantment());
```

3. Add to `src/config.ts`:

```typescript
ENCHANTMENTS: {
  // ...existing enchantments
  MY_ENCHANTMENT: 'enchant_mod:my_enchantment',
}
```

4. Rebuild: `npm run build`

## Troubleshooting

### "Beta APIs" error
Make sure you enable "Beta APIs" in the world's Experiments settings.

### Scripts not loading
- Check the content log in Minecraft (Settings > Creator > Enable Content Log)
- Press Ctrl+H in-game to view logs

### Enchantment not working
- Use `!enchant info` to verify the enchantment is applied
- Check that the item type is in the `applicableItems` list

## License

MIT License

## Credits

- [Bedrock Wiki](https://wiki.bedrock.dev/) - Documentation and guides
- [Microsoft Minecraft Creator](https://learn.microsoft.com/minecraft/creator/) - Official API reference
