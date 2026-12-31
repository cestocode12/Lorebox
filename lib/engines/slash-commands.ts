import type { Campaign, NavSection } from '../types';
import type { EngineStatePatch } from './ai-director-engine';
import { computeEffectiveAttributes } from './character-engine';
import { formatWorldClock } from './timeline-engine';

export interface SlashCommandMeta {
  command: string;
  usage: string;
  description: string;
  category: 'Inspect' | 'Engine' | 'Navigate';
}

export const SLASH_COMMAND_LIST: SlashCommandMeta[] = [
  { command: '/stats', usage: '/stats', description: 'Show attributes, level, and currency', category: 'Inspect' },
  { command: '/abilities', usage: '/abilities', description: 'List unlocked abilities and cooldowns', category: 'Inspect' },
  { command: '/skills', usage: '/skills', description: 'List skill mastery ranks and XP', category: 'Inspect' },
  { command: '/inventory', usage: '/inventory', description: 'Show carried and equipped items', category: 'Inspect' },
  { command: '/quests', usage: '/quests', description: 'View active objectives and quests', category: 'Inspect' },
  { command: '/relationships', usage: '/relationships', description: 'Review NPC trust & respect standings', category: 'Inspect' },
  { command: '/time', usage: '/time', description: 'Check current story clock and chapter', category: 'Inspect' },
  { command: '/level', usage: '/level [n]', description: 'Adjust player level directly (+1 default)', category: 'Engine' },
  { command: '/train', usage: '/train [skill]', description: 'Award +40 XP to a skill', category: 'Engine' },
  { command: '/give', usage: '/give <item>', description: 'Grant an item into your inventory', category: 'Engine' },
  { command: '/title', usage: '/title <title>', description: 'Set a new player title', category: 'Engine' },
  { command: '/objective', usage: '/objective <text>', description: 'Rewrite your active story objective', category: 'Engine' },
  { command: '/chapter', usage: '/chapter', description: 'Advance to the next chapter', category: 'Engine' },
  { command: '/rest', usage: '/rest', description: 'Rest (+2h) and restore all vitals', category: 'Engine' },
  { command: '/undo', usage: '/undo', description: 'Rewind to the previous turn snapshot', category: 'Engine' },
  { command: '/checkpoint', usage: '/checkpoint', description: 'Save a quick timeline snapshot', category: 'Engine' },
  { command: '/save', usage: '/save', description: 'Persist current chronicle locally', category: 'Engine' },
  { command: '/director', usage: '/director', description: 'Open AI Director & Settings drawer', category: 'Navigate' },
  { command: '/map', usage: '/map', description: 'Open the world atlas', category: 'Navigate' },
  { command: '/memories', usage: '/memories', description: 'Open the lore and memory library', category: 'Navigate' },
  { command: '/branch', usage: '/branch', description: 'Open timeline branch manager', category: 'Navigate' },
  { command: '/help', usage: '/help', description: 'Show all slash commands', category: 'Inspect' },
];

export interface SlashCommandResult {
  handled: boolean;
  messageText?: string;
  navigateTo?: NavSection;
  triggerAction?: 'save' | 'checkpoint' | 'rest' | 'undo' | 'settings';
  enginePatch?: EngineStatePatch;
}

export function getSlashSuggestions(input: string): SlashCommandMeta[] {
  const trimmed = input.trim();
  if (!trimmed.startsWith('/')) return [];
  const token = trimmed.split(/\s+/)[0].toLowerCase();
  if (trimmed.includes(' ')) return [];
  return SLASH_COMMAND_LIST.filter((c) => c.command.startsWith(token)).slice(0, 8);
}

export function executeSlashCommand(rawInput: string, campaign: Campaign): SlashCommandResult {
  const trimmed = rawInput.trim();
  if (!trimmed.startsWith('/')) {
    return { handled: false };
  }

  const parts = trimmed.split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const arg = trimmed.slice(parts[0].length).trim();
  const c = campaign.character;
  const eff = computeEffectiveAttributes(c);

  switch (cmd) {
    case '/character':
    case '/stats':
      return {
        handled: true,
        messageText: `**${c.name}** — ${c.title} (${c.race})\n\nLevel ${c.level} · Rep ${c.reputation} · ${c.currency} ${c.currencyLabel}\n\nSTR ${eff.strength} · AGI ${eff.agility} · END ${eff.endurance} · INT ${eff.intelligence} · MAG ${eff.magicPower} · CTRL ${eff.magicControl}`,
      };
    case '/abilities':
      return {
        handled: true,
        messageText:
          `**Unlocked Abilities (${c.abilities.length})**\n\n` +
          c.abilities.map((a) => `- **${a.name}** (${a.rarity}) — Cost ${a.cost}, Mastery ${a.mastery}%, CD ${a.currentCooldown}/${a.cooldown}`).join('\n'),
      };
    case '/skills':
      return {
        handled: true,
        messageText: `**Skills**\n\n` + c.skills.map((s) => `- ${s.name}: Lv ${s.level} (${s.rank})`).join('\n'),
      };
    case '/inventory':
      return {
        handled: true,
        messageText:
          `**Inventory (${c.inventory.length} items)**\n\n` +
          c.inventory.map((it) => `- ${it.name} ×${it.quantity}${it.equipped ? ' [Equipped]' : ''}`).join('\n'),
      };
    case '/quests':
      return {
        handled: true,
        messageText:
          `**Active Quests**\n\n` +
          campaign.quests
            .filter((q) => q.status === 'Active')
            .map((q) => `- **${q.title}** (${q.type}): ${q.description}`)
            .join('\n'),
      };
    case '/time':
      return {
        handled: true,
        messageText: `**World Clock:** ${formatWorldClock(campaign.clock)} · Chapter ${campaign.chapter} · Turn ${campaign.turnCount}`,
      };
    case '/memories':
      return { handled: true, navigateTo: 'memories', messageText: `Opening Memory Library (${campaign.memories.length} records).` };
    case '/map':
      return { handled: true, navigateTo: 'universes', messageText: 'Opening interactive world atlas.' };
    case '/director':
    case '/settings':
      return { handled: true, triggerAction: 'settings', messageText: 'Opening AI Director & Settings.' };
    case '/undo':
      return { handled: true, triggerAction: 'undo', messageText: 'Rewinding to the previous turn snapshot.' };
    case '/relationships':
      return {
        handled: true,
        messageText:
          `**Key Relationships**\n` +
          campaign.relationships
            .slice(0, 10)
            .map((r) => `• **${r.npcName}** — ${r.category} (Trust ${r.trust}, Respect ${r.respect})`)
            .join('\n'),
      };
    case '/level': {
      const delta = arg ? Math.max(-5, Math.min(5, parseInt(arg, 10) || 1)) : 1;
      return {
        handled: true,
        enginePatch: { levelDelta: delta },
        messageText: `Adjusted **${c.name}** by ${delta > 0 ? '+' : ''}${delta} level.`,
      };
    }
    case '/train': {
      const skillName = arg || c.skills[0]?.name || 'Combat Instinct';
      return {
        handled: true,
        enginePatch: { grantSkills: [{ name: skillName, xpDelta: 40 }] },
        messageText: `Trained **${skillName}** (+40 XP).`,
      };
    }
    case '/give': {
      if (!arg) {
        return { handled: true, messageText: 'Usage: `/give <item name>`' };
      }
      return {
        handled: true,
        enginePatch: {
          grantItems: [{ name: arg, category: 'Artifact', rarity: 'Rare', quantity: 1 }],
        },
        messageText: `Added **${arg}** to inventory.`,
      };
    }
    case '/title': {
      if (!arg) {
        return { handled: true, messageText: 'Usage: `/title <new title>`' };
      }
      return {
        handled: true,
        enginePatch: { setTitle: arg },
        messageText: `Title updated to **${arg}**.`,
      };
    }
    case '/objective': {
      if (!arg) {
        return { handled: true, messageText: 'Usage: `/objective <new objective>`' };
      }
      return {
        handled: true,
        enginePatch: { setObjective: arg },
        messageText: `Objective updated: **${arg}**`,
      };
    }
    case '/chapter':
      return {
        handled: true,
        enginePatch: { chapterDelta: 1 },
        messageText: `Advanced chronicle to **Chapter ${campaign.chapter + 1}**.`,
      };
    case '/save':
      return { handled: true, triggerAction: 'save', messageText: 'Campaign saved locally to browser storage.' };
    case '/checkpoint':
      return { handled: true, triggerAction: 'checkpoint', messageText: 'Checkpoint snapshot recorded.' };
    case '/rest':
      return { handled: true, triggerAction: 'rest', messageText: 'You rest and recover vitality and reserves (+2 hours).' };
    case '/branch':
      return { handled: true, navigateTo: 'timeline', messageText: 'Opening Timeline & Branch Manager.' };
    case '/help':
      return {
        handled: true,
        messageText:
          '**Commands**\n' +
          SLASH_COMMAND_LIST.map((s) => `- \`${s.usage}\` — ${s.description}`).join('\n'),
      };
    default:
      return {
        handled: true,
        messageText: `Unknown command \`${cmd}\`. Type \`/help\` to list commands.`,
      };
  }
}
