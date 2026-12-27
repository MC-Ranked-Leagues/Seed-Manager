import { describe, expect, test } from "vitest";
import type { Doc } from "@/convex/_generated/dataModel";
import {
  formatLeagueTimeLimits,
  getLeaguePreset,
  getLeagueTimeLimit,
  getLeagueTimeLimitAfterFirstCompletion,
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
});
