import { describe, expect, test } from "vitest";
import type { Doc } from "@/convex/_generated/dataModel";
import {
  PRESET_FLAGS,
  PRESET_FLAG_DETAILS,
  countEnabledPresetFlags,
  formatLeagueTimeLimits,
  formatPresetMinutesInput,
  getDefaultPreset,
  getLeaguePreset,
  getLeagueTimeLimit,
  getLeagueTimeLimitAfterFirstCompletion,
  hasPresetFlag,
  parsePresetMinutesInput,
  setPresetFlag,
} from "@/lib/presets";

function makeLeague(
  leagueNumber: number,
  overrides: Partial<Doc<"leagues">> = {}
): Doc<"leagues"> {
  return {
    _id: `league-${leagueNumber}` as Doc<"leagues">["_id"],
    _creationTime: 0,
    leagueNumber,
    leagueName: `League ${leagueNumber}`,
    seedCount: 0,
    usedSeedCount: 0,
    ...overrides,
  };
}

describe("league preset time limits", () => {
  test("uses updated MCRL defaults for leagues 1-7", () => {
    expect(
      [1, 2, 3, 4, 5, 6, 7].map((leagueNumber) => {
        const league = makeLeague(leagueNumber);
        return {
          leagueNumber,
          timeLimit: getLeagueTimeLimit(league),
          afterFirstCompletion: getLeagueTimeLimitAfterFirstCompletion(league),
        };
      })
    ).toEqual([
      { leagueNumber: 1, timeLimit: 1200, afterFirstCompletion: 240 },
      { leagueNumber: 2, timeLimit: 1200, afterFirstCompletion: 300 },
      { leagueNumber: 3, timeLimit: 1200, afterFirstCompletion: 330 },
      { leagueNumber: 4, timeLimit: 1200, afterFirstCompletion: 0 },
      { leagueNumber: 5, timeLimit: 1500, afterFirstCompletion: 0 },
      { leagueNumber: 6, timeLimit: 1800, afterFirstCompletion: 0 },
      { leagueNumber: 7, timeLimit: 3600, afterFirstCompletion: 0 },
    ]);
  });

  test("applies saved league overrides and writes both limits into preset option", () => {
    const league = makeLeague(1, {
      presetTimeLimit: 1500,
      presetTimeLimitAfterFirstCompletion: 270,
    });

    const { preset } = getLeaguePreset(null, league);

    expect(preset.option.timeLimit).toBe(1500);
    expect(preset.option.timeAttack).toBe(270);
  });

  test("allows explicitly overriding after-first-completion limit to 0", () => {
    const league = makeLeague(1, {
      presetTimeLimitAfterFirstCompletion: 0,
    });

    const { preset } = getLeaguePreset(null, league);

    expect(preset.option.timeLimit).toBe(1200);
    expect(preset.option.timeAttack).toBe(0);
  });

  test("formats combined league time limits for display", () => {
    expect(formatLeagueTimeLimits(makeLeague(1))).toBe(
      "20 min (+4 min after 1st)"
    );
    expect(formatLeagueTimeLimits(makeLeague(3))).toBe(
      "20 min (+5 min 30 sec after 1st)"
    );
    expect(formatLeagueTimeLimits(makeLeague(4))).toBe("20 min");
    expect(
      formatLeagueTimeLimits(
        makeLeague(1, {
          presetTimeLimit: 0,
          presetTimeLimitAfterFirstCompletion: 240,
        })
      )
    ).toBe("+4 min after 1st");
    expect(
      formatLeagueTimeLimits(
        makeLeague(1, {
          presetTimeLimit: 0,
          presetTimeLimitAfterFirstCompletion: 0,
        })
      )
    ).toBe("No limit");
  });

  test("falls back to base preset limits for leagues without hardcoded defaults", () => {
    const base = {
      ...getDefaultPreset(),
      option: {
        ...getDefaultPreset().option,
        timeLimit: 1500,
        timeAttack: 360,
      },
    };
    const settings = {
      basePreset: JSON.stringify(base),
    } as Doc<"settings">;

    const league8 = getLeaguePreset(settings, makeLeague(8)).preset;
    expect(league8.option.timeLimit).toBe(1500);
    expect(league8.option.timeAttack).toBe(360);

    // League 4 keeps its explicit MCRL default (20m, no post-1st limit).
    const league4 = getLeaguePreset(settings, makeLeague(4)).preset;
    expect(league4.option.timeLimit).toBe(1200);
    expect(league4.option.timeAttack).toBe(0);
  });

  test("handles high-bit 6.1.1 flags even when flag.list only has one entry", () => {
    const shortPreset = {
      ...getDefaultPreset(),
      option: {
        ...getDefaultPreset().option,
        flag: { list: [{ value: 1 }] },
      },
    };

    const updated = setPresetFlag(shortPreset, "FAST_LIVE_REPLAY", true);
    expect(updated.option.flag.list).toHaveLength(2);
    expect(hasPresetFlag(updated, "FAST_LIVE_REPLAY")).toBe(true);
    expect(hasPresetFlag(updated, "FILTERED_SEED")).toBe(true);
  });

  test("defines metadata for every flag and parses minute inputs cleanly", () => {
    expect(Object.keys(PRESET_FLAG_DETAILS)).toHaveLength(PRESET_FLAGS.length);
    expect(countEnabledPresetFlags(getDefaultPreset())).toBe(16);

    expect(parsePresetMinutesInput("")).toBe(0);
    expect(parsePresetMinutesInput("5.5")).toBe(330);
    expect(parsePresetMinutesInput("-1")).toBeNull();
    expect(formatPresetMinutesInput(330)).toBe("5.5");
  });
});
