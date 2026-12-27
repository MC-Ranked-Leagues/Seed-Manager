import { Lock, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  PRESET_FLAGS,
  PRESET_FLAG_CATEGORIES,
  PRESET_FLAG_DETAILS,
  isPresetFlagEffective,
  type Preset,
  type PresetFlag,
} from "@/lib/presets";
import { cn } from "@/lib/utils";

type FlagFilter = "all" | "enabled" | "disabled";

type BasePresetFlagsSectionProps = {
  preset: Preset;
  onToggleFlag: (flag: PresetFlag, enabled: boolean) => void;
};

export function BasePresetFlagsSection({
  preset,
  onToggleFlag,
}: BasePresetFlagsSectionProps) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FlagFilter>("all");

  const enabledCount = useMemo(
    () =>
      PRESET_FLAGS.filter((flag) => isPresetFlagEffective(preset, flag)).length,
    [preset]
  );
  const disabledCount = PRESET_FLAGS.length - enabledCount;
  const query = search.trim().toLowerCase();

  const groupedFlags = useMemo(() => {
    return PRESET_FLAG_CATEGORIES.map((category) => {
      const categoryFlags = PRESET_FLAGS.filter(
        (flag) => PRESET_FLAG_DETAILS[flag].category === category.id
      );
      const categoryEnabledCount = categoryFlags.filter((flag) =>
        isPresetFlagEffective(preset, flag)
      ).length;

      const visibleFlags = categoryFlags.filter((flag) => {
        const enabled = isPresetFlagEffective(preset, flag);
        if (filter === "enabled" && !enabled) return false;
        if (filter === "disabled" && enabled) return false;
        if (!query) return true;

        const details = PRESET_FLAG_DETAILS[flag];
        return (
          details.label.toLowerCase().includes(query) ||
          details.description.toLowerCase().includes(query) ||
          flag.toLowerCase().includes(query)
        );
      });

      return {
        ...category,
        totalCount: categoryFlags.length,
        enabledCount: categoryEnabledCount,
        visibleFlags,
      };
    }).filter((group) => group.visibleFlags.length > 0);
  }, [filter, preset, query]);

  const filterOptions: Array<{
    value: FlagFilter;
    label: string;
    count: number;
  }> = [
    { value: "all", label: "All", count: PRESET_FLAGS.length },
    { value: "enabled", label: "Enabled", count: enabledCount },
    { value: "disabled", label: "Disabled", count: disabledCount },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Search room flags"
            className="pr-7 pl-8"
            onChange={(event) => setSearch(event.currentTarget.value)}
            placeholder="Search flags..."
            value={search}
          />
          {search && (
            <button
              aria-label="Clear search"
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded-sm p-0.5 text-muted-foreground hover:text-foreground"
              onClick={() => setSearch("")}
              type="button"
            >
              <X className="size-3" />
            </button>
          )}
        </div>

        <div
          aria-label="Filter flags by state"
          className="inline-flex items-center rounded-lg border bg-muted/40 p-0.5"
          role="group"
        >
          {filterOptions.map((option) => {
            const active = filter === option.value;
            return (
              <button
                key={option.value}
                aria-pressed={active}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                  active
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
                onClick={() => setFilter(option.value)}
                type="button"
              >
                <span>{option.label}</span>
                <span className="font-mono text-[0.6875rem] text-muted-foreground tabular-nums">
                  {option.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {groupedFlags.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed py-10 text-center">
          <p className="text-sm font-medium text-foreground">
            No matching flags
          </p>
          <p className="text-xs text-muted-foreground">
            Try clearing your search or switching the state filter.
          </p>
          <Button
            onClick={() => {
              setSearch("");
              setFilter("all");
            }}
            size="sm"
            type="button"
            variant="outline"
          >
            Reset filter
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {groupedFlags.map((group) => (
            <section key={group.id} className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-medium text-foreground">
                  {group.label}
                </h3>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  {group.enabledCount}/{group.totalCount} enabled
                </span>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {group.visibleFlags.map((flag) => {
                  const details = PRESET_FLAG_DETAILS[flag];
                  const locked = flag === "DISPLAY_SEED_TYPE";
                  const enabled = isPresetFlagEffective(preset, flag);
                  const inputId = `preset-flag-${flag}`;

                  return (
                    <label
                      key={flag}
                      htmlFor={inputId}
                      className={cn(
                        "flex items-start justify-between gap-3 rounded-lg border px-3 py-2.5 transition-colors",
                        locked ? "cursor-default" : "cursor-pointer",
                        enabled
                          ? "border-primary/40 bg-primary/6 dark:border-primary/50 dark:bg-primary/12"
                          : "border-border/80 bg-transparent hover:bg-muted/40"
                      )}
                    >
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={cn(
                              "size-1.5 shrink-0 rounded-full",
                              enabled ? "bg-primary" : "bg-muted-foreground/35"
                            )}
                          />
                          <span
                            className={cn(
                              "text-xs font-medium",
                              enabled
                                ? "text-foreground"
                                : "text-muted-foreground"
                            )}
                          >
                            {details.label}
                          </span>
                          {locked && (
                            <Badge variant="secondary" className="gap-1">
                              <Lock className="size-2.5" />
                              Always on
                            </Badge>
                          )}
                        </div>
                        <p className="pl-3 text-[0.7rem]/relaxed text-muted-foreground">
                          {details.description}
                        </p>
                      </div>

                      <Switch
                        id={inputId}
                        checked={enabled}
                        className="mt-0.5 shrink-0"
                        disabled={locked}
                        onCheckedChange={(checked) =>
                          onToggleFlag(flag, checked)
                        }
                      />
                    </label>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
