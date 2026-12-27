import { strToU8, zipSync } from "fflate";
import type { Doc } from "@/convex/_generated/dataModel";
import { SEED_TYPES } from "@/lib/consts";

// MCSR Ranked MatchFlag.Type, in ordinal order. The bit for a flag is its index.
export const PRESET_FLAGS = [
  "FILTERED_SEED",
  "REDUCE_WAITING_TIME",
  "SHOW_ADVANCEMENT",
  "SHOW_FIRST_ADVANCEMENT_ONLY",
  "RESET_MESSAGE",
  "IGT_MODE",
  "MODIFIED_PORTAL_BEHAVIORS",
  "CLEAN_SPAWN",
  "GENERATE_ARTIFICIAL_LAVA_POOLS",
  "DISABLE_MINING_FATIGUE",
  "MODIFY_PIGLIN_BARTER",
  "NO_MONSTER_SPAWN_IN_BASTION",
  "STANDARDIZED_PERCH",
  "DEPRECATED_LOWER_DRAGON_FIRST_NODE",
  "IMMEDIATELY_DRAGON_PERCH",
  "DISABLE_F3_SCREEN",
  "DISABLE_COPY_LOCATION",
  "DISABLE_F3_DEBUGS",
  "DISABLE_FORFEIT",
  "DISABLE_RESET",
  "ICARUS",
  "HALF_HEART",
  "HARDCORE",
  "DISABLE_MODIFIED_LOOT_TABLES",
  "DISABLE_LIVE_MATCH_GUI",
  "PIGLIN_BRUTE_MODE",
  "BEGINNER_MODE",
  "OPTIMIZED_LIVE_REPLAY",
  "DISABLE_PUBLIC_REPLAY",
  "DISPLAY_SEED_TYPE",
  "ALLOW_USE_COMMANDS",
  "FORCE_REJOIN_DISCONNECTION",
  "REPLACE_ZOMBIE_SPAWNER",
  "READY_TOGGLE",
  "STANDARDIZED_WOODLIGHTS",
  "FAST_LIVE_REPLAY",
  "SHOW_OVERWORLD_ICON",
  "SHOW_BASTION_ICON",
] as const;

export type PresetFlag = (typeof PRESET_FLAGS)[number];

export type PresetFlagCategory =
  "world" | "gameplay" | "dragon" | "interface" | "match";

export const PRESET_FLAG_CATEGORIES: ReadonlyArray<{
  id: PresetFlagCategory;
  label: string;
}> = [
  { id: "world", label: "World" },
  { id: "gameplay", label: "Gameplay" },
  { id: "dragon", label: "Dragon" },
  { id: "interface", label: "Interface" },
  { id: "match", label: "Match & replays" },
];

export const PRESET_FLAG_DETAILS: Record<
  PresetFlag,
  { label: string; description: string; category: PresetFlagCategory }
> = {
  FILTERED_SEED: {
    label: "Use filtered seed",
    description: "Use a filtered random seed when seed inputs are blank.",
    category: "world",
  },
  CLEAN_SPAWN: {
    label: "Remove block entities from spawn",
    description:
      "Removes block entities from dungeons, ocean ruins, and mineshafts near spawn.",
    category: "world",
  },
  GENERATE_ARTIFICIAL_LAVA_POOLS: {
    label: "Generate artificial lava pools",
    description: "Generates lava pools around villages and desert temples.",
    category: "world",
  },
  REPLACE_ZOMBIE_SPAWNER: {
    label: "Replace zombie spawner",
    description: "Replaces zombie spawners in dungeons with another mob.",
    category: "world",
  },
  STANDARDIZED_WOODLIGHTS: {
    label: "Standardized portal fire lighting",
    description: "Standardizes how long lava takes to ignite a nether portal.",
    category: "world",
  },
  MODIFIED_PORTAL_BEHAVIORS: {
    label: "Modified portal behaviors",
    description: "Adjusts first overworld and blind nether portal placement.",
    category: "world",
  },
  NO_MONSTER_SPAWN_IN_BASTION: {
    label: "No monster spawn in bastion",
    description: "Prevents hostile monsters from spawning in Bastion Remnants.",
    category: "world",
  },
  DISABLE_MINING_FATIGUE: {
    label: "Disable mining fatigue",
    description: "Disables the mining fatigue effect from Elder Guardians.",
    category: "gameplay",
  },
  MODIFY_PIGLIN_BARTER: {
    label: "Modified piglin barters",
    description:
      "Adjusts piglin barters for consistent obsidian and ender pearls.",
    category: "gameplay",
  },
  DISABLE_MODIFIED_LOOT_TABLES: {
    label: "Disable modified loot tables",
    description:
      "Disables MCSR Ranked loot table modifications such as ruined portals.",
    category: "gameplay",
  },
  ICARUS: {
    label: "Icarus mode",
    description: "Starts the match with 1 Elytra and 64 Firework Rockets.",
    category: "gameplay",
  },
  HALF_HEART: {
    label: "Half-heart mode",
    description: "Starts the match with only half a heart (1 HP).",
    category: "gameplay",
  },
  HARDCORE: {
    label: "Hardcore mode",
    description: "Locks difficulty to Hard and resets the world on death.",
    category: "gameplay",
  },
  BEGINNER_MODE: {
    label: "Beginner mode",
    description:
      "Enables keep inventory and respawning at the last split position.",
    category: "gameplay",
  },
  PIGLIN_BRUTE_MODE: {
    label: "Piglin brute mode",
    description: "Powered by Piglins.",
    category: "gameplay",
  },
  ALLOW_USE_COMMANDS: {
    label: "Allow cheat commands",
    description: "Allows players to run cheat commands during the match.",
    category: "gameplay",
  },
  STANDARDIZED_PERCH: {
    label: "Standardized dragon perch",
    description:
      "Ender Dragon perches at roughly the same time for all players.",
    category: "dragon",
  },
  IMMEDIATELY_DRAGON_PERCH: {
    label: "Dragon perch immediately",
    description: "Ender Dragon starts perching as fast as possible.",
    category: "dragon",
  },
  DEPRECATED_LOWER_DRAGON_FIRST_NODE: {
    label: "Lower dragon first node (legacy)",
    description: "Legacy flag for lowering the dragon's first node height.",
    category: "dragon",
  },
  SHOW_ADVANCEMENT: {
    label: "Show advancement messages",
    description: "Broadcasts chat messages when players complete advancements.",
    category: "interface",
  },
  SHOW_FIRST_ADVANCEMENT_ONLY: {
    label: "Show advancement only once",
    description:
      "Only announces each advancement the first time any player completes it.",
    category: "interface",
  },
  RESET_MESSAGE: {
    label: "Send world reset message",
    description: "Notifies the room whenever a player resets their world.",
    category: "interface",
  },
  IGT_MODE: {
    label: "IGT mode",
    description:
      "Uses in-game time (IGT) instead of real time (RTA) for final times.",
    category: "interface",
  },
  DISABLE_F3_SCREEN: {
    label: "Disable F3 screen",
    description: "Disables the F3 debug screen during the match.",
    category: "interface",
  },
  DISABLE_COPY_LOCATION: {
    label: "Disable copy location",
    description: "Blocks F3+C and F3+I for no-calculator runs.",
    category: "interface",
  },
  DISABLE_F3_DEBUGS: {
    label: "Disable F3 debug features",
    description: "Disables F3 debug shortcuts except F3+C and F3+I.",
    category: "interface",
  },
  DISPLAY_SEED_TYPE: {
    label: "Display filtered seed type",
    description:
      "Shows the structure type on the countdown screen. Always enabled on export.",
    category: "interface",
  },
  SHOW_OVERWORLD_ICON: {
    label: "Show overworld seed icon",
    description: "Displays the overworld structure type icon for the room.",
    category: "interface",
  },
  SHOW_BASTION_ICON: {
    label: "Show bastion icon",
    description: "Displays the bastion type icon for the room.",
    category: "interface",
  },
  DISABLE_LIVE_MATCH_GUI: {
    label: "Disable live match GUI",
    description: 'Hides the "Current Match" overlay during play.',
    category: "interface",
  },
  REDUCE_WAITING_TIME: {
    label: "Reduce waiting time",
    description: "Shortens the match start countdown from 10s to 5s.",
    category: "match",
  },
  DISABLE_FORFEIT: {
    label: "Disable forfeit",
    description: "Prevents players from forfeiting the match.",
    category: "match",
  },
  DISABLE_RESET: {
    label: "Disable reset",
    description: "Prevents players from resetting their world.",
    category: "match",
  },
  READY_TOGGLE: {
    label: "Use player ready system",
    description:
      "Lets players toggle ready status in the lobby for hosts to see.",
    category: "match",
  },
  FORCE_REJOIN_DISCONNECTION: {
    label: "Force rejoin after disconnect",
    description:
      "Reconnecting after a client restart keeps the player in the match with a reset.",
    category: "match",
  },
  DISABLE_PUBLIC_REPLAY: {
    label: "Disable public replay",
    description: "Disables saving the match replay on the server.",
    category: "match",
  },
  OPTIMIZED_LIVE_REPLAY: {
    label: "Optimized live replay",
    description:
      "Omits non-player replay data to reduce bandwidth in large rooms (50+ players).",
    category: "match",
  },
  FAST_LIVE_REPLAY: {
    label: "Realtime RSA updating",
    description:
      "Sends live replay data every second instead of every 5 seconds.",
    category: "match",
  },
};

export const PRESET_GAME_MODES = [
  { value: "default", label: "Default" },
  { value: "scout", label: "Scout and Route" },
  { value: "most", label: "Most%" },
] as const;

export const PRESET_CHAT_MODES = [
  { value: 0, label: "All messages" },
  { value: 1, label: "Emoji only" },
  { value: 2, label: "Disabled" },
] as const;

export const PRESET_BOT_DIFFICULTIES = [
  { value: "RANDOM", label: "Random" },
  { value: "EASY", label: "Easy" },
  { value: "NORMAL", label: "Normal" },
  { value: "HARD", label: "Hard" },
] as const;

export type Preset = ReturnType<typeof createPreset>;

export const DEFAULT_PRESET_NAME_FORMAT = "MCRL L{league} #{number} {type}";

// MCRL base preset flags shared by every league.
const DEFAULT_FLAGS: PresetFlag[] = [
  "FILTERED_SEED",
  "SHOW_ADVANCEMENT",
  "SHOW_FIRST_ADVANCEMENT_ONLY",
  "MODIFIED_PORTAL_BEHAVIORS",
  "CLEAN_SPAWN",
  "GENERATE_ARTIFICIAL_LAVA_POOLS",
  "DISABLE_MINING_FATIGUE",
  "MODIFY_PIGLIN_BARTER",
  "NO_MONSTER_SPAWN_IN_BASTION",
  "STANDARDIZED_PERCH",
  "DEPRECATED_LOWER_DRAGON_FIRST_NODE",
  "DISPLAY_SEED_TYPE",
  "FORCE_REJOIN_DISCONNECTION",
  "REPLACE_ZOMBIE_SPAWNER",
  "READY_TOGGLE",
  "STANDARDIZED_WOODLIGHTS",
];

// MCRL defaults; each league can save its own.
const LEAGUE_TIME_LIMIT_SECONDS: Partial<Record<number, number>> = {
  1: 1200,
  2: 1200,
  3: 1200,
  4: 1200,
  5: 1500,
  6: 1800,
  7: 3600,
};

const LEAGUE_TIME_LIMIT_AFTER_FIRST_COMPLETION_SECONDS: Partial<
  Record<number, number>
> = {
  1: 240,
  2: 300,
  3: 330,
  4: 0,
  5: 0,
  6: 0,
  7: 0,
};

// Bits of the room's "Display Seed Type" buttons. Ranked has no jungle
// pyramid button, so those seeds show no structure.
const PRESET_SEED_TYPE_BITS: Record<keyof typeof SEED_TYPES, number> = {
  BURIED_TREASURE: 1,
  SHIPWRECK: 2,
  VILLAGE: 4,
  RUINED_PORTAL: 8,
  DESERT_TEMPLE: 16,
  JUNGLE_PYRAMID: 0,
};

function createPreset() {
  return {
    author: "rankedLeagueSeedManager",
    name: "",
    option: {
      overworldSeed: "",
      netherSeed: "",
      theEndSeed: "",
      rngSeed: "",
      flag: { list: [{ value: 0 }, { value: 0 }] },
      category: "ANY",
      command: "",
      roomName: "",
      waitingImageUrl: "",
      availableFakePlayer: false,
      fakePlayerLevel: "RANDOM",
      manualMaxPlayers: 99,
      voteCount: 0,
      completions: 99,
      timeLimit: 0,
      timeAttack: 0,
      lowerNodeHeight: 0,
      slowmodeTime: 1,
      chatMode: 0,
      seedType: { value: 0 },
      bastionType: { value: 15 },
      gameMode: { type: "default" },
    },
    version: 2,
  };
}

export function getDefaultPreset() {
  return DEFAULT_FLAGS.reduce(
    (preset, flag) => setPresetFlag(preset, flag, true),
    createPreset()
  );
}

// The saved base preset, or the MCRL defaults when none is saved.
export function getBasePreset(settings: Doc<"settings"> | null) {
  return {
    preset: parsePreset(settings?.basePreset ?? "") ?? getDefaultPreset(),
    nameFormat: settings?.presetNameFormat ?? DEFAULT_PRESET_NAME_FORMAT,
  };
}

export function getLeagueTimeLimit(
  league: Doc<"leagues">,
  basePreset?: Preset
) {
  return (
    league.presetTimeLimit ??
    LEAGUE_TIME_LIMIT_SECONDS[league.leagueNumber] ??
    basePreset?.option.timeLimit ??
    0
  );
}

export function getLeagueTimeLimitAfterFirstCompletion(
  league: Doc<"leagues">,
  basePreset?: Preset
) {
  return (
    league.presetTimeLimitAfterFirstCompletion ??
    LEAGUE_TIME_LIMIT_AFTER_FIRST_COMPLETION_SECONDS[league.leagueNumber] ??
    basePreset?.option.timeAttack ??
    0
  );
}

export function formatPresetMinutesInput(seconds: number) {
  return String(Number((seconds / 60).toFixed(4)));
}

export function parsePresetMinutesInput(value: string) {
  const trimmed = value.trim();
  if (trimmed === "") {
    return 0;
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return null;
  }

  return Math.round(parsed * 60);
}

export function formatPresetTimeLimit(seconds: number) {
  if (seconds === 0) {
    return "No limit";
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  if (remainingSeconds === 0) {
    return `${minutes} min`;
  }

  if (minutes === 0) {
    return `${remainingSeconds} sec`;
  }

  return `${minutes} min ${remainingSeconds} sec`;
}

export function formatLeagueTimeLimits(
  league: Doc<"leagues">,
  basePreset?: Preset
) {
  const timeLimit = getLeagueTimeLimit(league, basePreset);
  const afterFirst = getLeagueTimeLimitAfterFirstCompletion(league, basePreset);

  if (afterFirst === 0) {
    return formatPresetTimeLimit(timeLimit);
  }

  const afterFirstLabel = `+${formatPresetTimeLimit(afterFirst)} after 1st`;
  if (timeLimit === 0) {
    return afterFirstLabel;
  }

  return `${formatPresetTimeLimit(timeLimit)} (${afterFirstLabel})`;
}

export function getLeaguePreset(
  settings: Doc<"settings"> | null,
  league: Doc<"leagues">
) {
  const { preset, nameFormat } = getBasePreset(settings);
  return {
    preset: {
      ...preset,
      option: {
        ...preset.option,
        timeLimit: getLeagueTimeLimit(league, preset),
        timeAttack: getLeagueTimeLimitAfterFirstCompletion(league, preset),
      },
    },
    nameFormat,
  };
}

export function isPresetFlagEffective(preset: Preset, flag: PresetFlag) {
  return flag === "DISPLAY_SEED_TYPE" || hasPresetFlag(preset, flag);
}

export function countEnabledPresetFlags(preset: Preset) {
  return PRESET_FLAGS.filter((flag) => isPresetFlagEffective(preset, flag))
    .length;
}

export function parsePreset(json: string): Preset | null {
  try {
    const preset = JSON.parse(json) as Preset;
    return Array.isArray(preset?.option?.flag?.list) ? preset : null;
  } catch {
    return null;
  }
}

export function formatPresetFlag(flag: PresetFlag) {
  return PRESET_FLAG_DETAILS[flag].label;
}

function flagBit(flag: PresetFlag) {
  const bit = PRESET_FLAGS.indexOf(flag);
  // Two 32-bit groups, matching Java's signed ints (bit 31 is negative).
  return { group: Math.floor(bit / 32), mask: 1 << (bit % 32) };
}

export function hasPresetFlag(preset: Preset, flag: PresetFlag) {
  const { group, mask } = flagBit(flag);
  return ((preset.option.flag.list[group]?.value ?? 0) & mask) !== 0;
}

// Toggles one bit so flags this list doesn't know about are kept.
export function setPresetFlag(
  preset: Preset,
  flag: PresetFlag,
  enabled: boolean
): Preset {
  const { group, mask } = flagBit(flag);
  const nextLength = Math.max(preset.option.flag.list.length, group + 1);
  const list = Array.from({ length: nextLength }, (_, index) => {
    const item = preset.option.flag.list[index] ?? { value: 0 };
    return index === group
      ? { value: enabled ? item.value | mask : item.value & ~mask }
      : item;
  });
  return { ...preset, option: { ...preset.option, flag: { list } } };
}

export function buildPresetFiles(
  base: Preset,
  nameFormat: string,
  leagueNumber: number,
  seeds: Doc<"seeds">[]
) {
  const withDisplay = setPresetFlag(base, "DISPLAY_SEED_TYPE", true);

  return seeds.map((seed, index) => {
    const seedNumber = seed.seedNumber ?? index + 1;
    const name = nameFormat
      .replace(/\{league\}/g, String(leagueNumber))
      .replace(/\{number\}/g, String(seedNumber))
      .replace(/\{type\}/g, seed.type ? SEED_TYPES[seed.type] : "Seed");
    const preset: Preset = {
      ...withDisplay,
      name,
      option: {
        ...withDisplay.option,
        overworldSeed: seed.overworld,
        netherSeed: seed.nether,
        theEndSeed: seed.end,
        rngSeed: seed.rng,
        roomName: name,
        seedType: { value: seed.type ? PRESET_SEED_TYPE_BITS[seed.type] : 0 },
      },
    };

    // Zero-padded so the in-game list, which follows file order, stays in seed order.
    return {
      fileName: `${String(seedNumber).padStart(2, "0")} ${name.replace(/[\\/:*?"<>|]/g, "_")}.rsp`,
      preset,
    };
  });
}

export function zipPresetFiles(files: ReturnType<typeof buildPresetFiles>) {
  return zipSync(
    Object.fromEntries(
      files.map(({ fileName, preset }) => [
        fileName,
        strToU8(JSON.stringify(preset, null, 2)),
      ])
    )
  );
}
