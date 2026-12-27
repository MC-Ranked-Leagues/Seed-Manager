import { Badge } from "@/components/ui/badge";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  PRESET_BOT_DIFFICULTIES,
  PRESET_CHAT_MODES,
  PRESET_GAME_MODES,
  type Preset,
} from "@/lib/presets";

type BasePresetSettingsSectionProps = {
  preset: Preset;
  nameFormat: string;
  previewName: string;
  timeLimitMinutes: string;
  afterFirstCompletionMinutes: string;
  timeLimitInvalid: boolean;
  afterFirstCompletionInvalid: boolean;
  onNameFormatChange: (value: string) => void;
  onTimeLimitMinutesChange: (value: string) => void;
  onAfterFirstCompletionMinutesChange: (value: string) => void;
  onOptionChange: (patch: Partial<Preset["option"]>) => void;
};

export function BasePresetSettingsSection({
  preset,
  nameFormat,
  previewName,
  timeLimitMinutes,
  afterFirstCompletionMinutes,
  timeLimitInvalid,
  afterFirstCompletionInvalid,
  onNameFormatChange,
  onTimeLimitMinutesChange,
  onAfterFirstCompletionMinutesChange,
  onOptionChange,
}: BasePresetSettingsSectionProps) {
  const option = preset.option;
  const previewTooLong = previewName.length > 32;
  const currentGameMode = option.gameMode?.type ?? "default";
  const currentChatMode = String(option.chatMode ?? 0);
  const currentBotDifficulty = option.fakePlayerLevel || "RANDOM";

  const selectedGameModeLabel =
    PRESET_GAME_MODES.find((mode) => mode.value === currentGameMode)?.label ??
    currentGameMode;
  const selectedChatModeLabel =
    PRESET_CHAT_MODES.find((mode) => String(mode.value) === currentChatMode)
      ?.label ?? "All messages";
  const selectedBotDifficultyLabel =
    PRESET_BOT_DIFFICULTIES.find(
      (level) => level.value === currentBotDifficulty
    )?.label ?? currentBotDifficulty;

  const updateWholeNumber = (
    key:
      | "manualMaxPlayers"
      | "completions"
      | "voteCount"
      | "slowmodeTime"
      | "lowerNodeHeight",
    raw: string,
    max?: number
  ) => {
    const parsed = raw.trim() === "" ? 0 : Math.floor(Number(raw));
    if (!Number.isFinite(parsed) || parsed < 0) return;
    const clamped = max !== undefined ? Math.min(parsed, max) : parsed;
    onOptionChange({ [key]: clamped });
  };

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3">
        <div>
          <h3 className="text-sm font-medium text-foreground">Room naming</h3>
          <p className="text-xs text-muted-foreground">
            Applied to each exported seed preset name and in-game room title.
          </p>
        </div>

        <Field data-invalid={previewTooLong}>
          <FieldLabel htmlFor="preset-name-format">Room name format</FieldLabel>
          <Input
            id="preset-name-format"
            aria-invalid={previewTooLong}
            onChange={(event) => onNameFormatChange(event.currentTarget.value)}
            value={nameFormat}
          />
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border bg-muted/40 px-2.5 py-1.5 text-xs">
            <span className="text-muted-foreground">
              Preview:{" "}
              <span className="font-mono text-foreground">{previewName}</span>
            </span>
            <Badge
              className="font-mono tabular-nums"
              variant={previewTooLong ? "destructive" : "secondary"}
            >
              {previewName.length}/32
            </Badge>
          </div>
          <FieldDescription>
            Available tokens: <code>{"{league}"}</code>,{" "}
            <code>{"{number}"}</code>, and <code>{"{type}"}</code>.
          </FieldDescription>
          <FieldError>
            {previewTooLong &&
              "Room names are limited to 32 characters in game."}
          </FieldError>
        </Field>
      </section>

      <Separator />

      <section className="flex flex-col gap-3">
        <div>
          <h3 className="text-sm font-medium text-foreground">
            Match &amp; timing
          </h3>
          <p className="text-xs text-muted-foreground">
            Room limits, fallback countdowns, voting, and chat moderation.
          </p>
        </div>

        <FieldGroup className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="preset-max-players">Max players</FieldLabel>
            <Input
              id="preset-max-players"
              min={0}
              onChange={(event) =>
                updateWholeNumber("manualMaxPlayers", event.currentTarget.value)
              }
              type="number"
              value={option.manualMaxPlayers ?? 0}
            />
            <FieldDescription>
              Set to 0 to use the room default limit.
            </FieldDescription>
          </Field>

          <Field>
            <FieldLabel htmlFor="preset-completions">Completions</FieldLabel>
            <Input
              id="preset-completions"
              min={0}
              onChange={(event) =>
                updateWholeNumber("completions", event.currentTarget.value)
              }
              type="number"
              value={option.completions ?? 0}
            />
            <FieldDescription>
              Match ends once this many players finish (99 for all players).
            </FieldDescription>
          </Field>

          <Field data-invalid={timeLimitInvalid}>
            <FieldLabel htmlFor="preset-base-time-limit">
              Default time limit (minutes)
            </FieldLabel>
            <Input
              id="preset-base-time-limit"
              aria-invalid={timeLimitInvalid}
              min={0}
              onChange={(event) =>
                onTimeLimitMinutesChange(event.currentTarget.value)
              }
              placeholder="0"
              step="any"
              type="number"
              value={timeLimitMinutes}
            />
            <FieldDescription>
              Fallback max duration (0 = no limit). Overridden per league.
            </FieldDescription>
            <FieldError>
              {timeLimitInvalid && "Enter 0 or a positive number of minutes."}
            </FieldError>
          </Field>

          <Field data-invalid={afterFirstCompletionInvalid}>
            <FieldLabel htmlFor="preset-base-time-attack">
              Default time limit after 1st completion (minutes)
            </FieldLabel>
            <Input
              id="preset-base-time-attack"
              aria-invalid={afterFirstCompletionInvalid}
              min={0}
              onChange={(event) =>
                onAfterFirstCompletionMinutesChange(event.currentTarget.value)
              }
              placeholder="0"
              step="any"
              type="number"
              value={afterFirstCompletionMinutes}
            />
            <FieldDescription>
              Fallback countdown after 1st finish (e.g. 5.5). Overridden per
              league.
            </FieldDescription>
            <FieldError>
              {afterFirstCompletionInvalid &&
                "Enter 0 or a positive number of minutes."}
            </FieldError>
          </Field>

          <Field>
            <FieldLabel htmlFor="preset-vote-count">
              Vote count to change seed
            </FieldLabel>
            <Input
              id="preset-vote-count"
              min={0}
              onChange={(event) =>
                updateWholeNumber("voteCount", event.currentTarget.value)
              }
              type="number"
              value={option.voteCount ?? 0}
            />
            <FieldDescription>
              Set to 0 so only hosts can change the seed.
            </FieldDescription>
          </Field>

          <Field>
            <FieldLabel htmlFor="preset-slowmode">
              Chat slowmode (seconds)
            </FieldLabel>
            <Input
              id="preset-slowmode"
              min={0}
              onChange={(event) =>
                updateWholeNumber("slowmodeTime", event.currentTarget.value)
              }
              type="number"
              value={option.slowmodeTime ?? 1}
            />
            <FieldDescription>
              Hosts, co-hosts, and RSA accounts always keep 1s slowmode.
            </FieldDescription>
          </Field>

          <Field>
            <FieldLabel htmlFor="preset-chat-mode">Member chat</FieldLabel>
            <Select
              onValueChange={(value) => {
                if (value !== null) {
                  onOptionChange({ chatMode: Number(value) });
                }
              }}
              value={currentChatMode}
            >
              <SelectTrigger id="preset-chat-mode" className="w-full">
                <SelectValue>{selectedChatModeLabel}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {PRESET_CHAT_MODES.map((mode) => (
                  <SelectItem key={mode.value} value={String(mode.value)}>
                    {mode.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldDescription>
              Applies to room members only; hosts are unaffected.
            </FieldDescription>
          </Field>
        </FieldGroup>
      </section>

      <Separator />

      <section className="flex flex-col gap-3">
        <div>
          <h3 className="text-sm font-medium text-foreground">
            World &amp; gameplay
          </h3>
          <p className="text-xs text-muted-foreground">
            Category, game mode, dragon perch height, and ranked bot options.
          </p>
        </div>

        <FieldGroup className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="preset-game-mode">Game mode</FieldLabel>
            <Select
              onValueChange={(value) => {
                if (value !== null) {
                  onOptionChange({
                    gameMode: { ...option.gameMode, type: value },
                  });
                }
              }}
              value={currentGameMode}
            >
              <SelectTrigger id="preset-game-mode" className="w-full">
                <SelectValue>{selectedGameModeLabel}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {PRESET_GAME_MODES.map((mode) => (
                  <SelectItem key={mode.value} value={mode.value}>
                    {mode.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field>
            <FieldLabel htmlFor="preset-category">Category</FieldLabel>
            <Input
              id="preset-category"
              onChange={(event) =>
                onOptionChange({ category: event.currentTarget.value })
              }
              placeholder="ANY"
              value={option.category ?? "ANY"}
            />
            <FieldDescription>
              SpeedrunIGT category ID (default: <code>ANY</code>).
            </FieldDescription>
          </Field>

          <Field>
            <FieldLabel htmlFor="preset-lower-node-height">
              Dragon first node height reduction (0–20)
            </FieldLabel>
            <Input
              id="preset-lower-node-height"
              max={20}
              min={0}
              onChange={(event) =>
                updateWholeNumber(
                  "lowerNodeHeight",
                  event.currentTarget.value,
                  20
                )
              }
              type="number"
              value={option.lowerNodeHeight ?? 0}
            />
            <FieldDescription>
              Lowers the dragon&apos;s first perch node in blocks for easier
              zero cycles.
            </FieldDescription>
          </Field>

          <div className="flex flex-col gap-3 rounded-lg border bg-muted/25 p-3">
            <Field orientation="horizontal">
              <FieldContent>
                <FieldLabel htmlFor="preset-fake-player">
                  Allow ranked bot
                </FieldLabel>
                <FieldDescription>
                  Enables a fake player bot in singleplayer filtered Any% rooms.
                </FieldDescription>
              </FieldContent>
              <Switch
                id="preset-fake-player"
                checked={Boolean(option.availableFakePlayer)}
                onCheckedChange={(checked) =>
                  onOptionChange({ availableFakePlayer: checked })
                }
              />
            </Field>

            {option.availableFakePlayer && (
              <Field>
                <FieldLabel htmlFor="preset-fake-player-level">
                  Bot difficulty
                </FieldLabel>
                <Select
                  onValueChange={(value) => {
                    if (value !== null) {
                      onOptionChange({ fakePlayerLevel: value });
                    }
                  }}
                  value={currentBotDifficulty}
                >
                  <SelectTrigger
                    id="preset-fake-player-level"
                    className="w-full"
                  >
                    <SelectValue>{selectedBotDifficultyLabel}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {PRESET_BOT_DIFFICULTIES.map((level) => (
                      <SelectItem key={level.value} value={level.value}>
                        {level.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            )}
          </div>
        </FieldGroup>
      </section>

      <Separator />

      <section className="flex flex-col gap-3">
        <div>
          <h3 className="text-sm font-medium text-foreground">
            Room customization
          </h3>
          <p className="text-xs text-muted-foreground">
            Optional startup commands and lobby background image.
          </p>
        </div>

        <FieldGroup className="grid gap-4">
          <Field>
            <FieldLabel htmlFor="preset-start-command">
              Run command on world join
            </FieldLabel>
            <Input
              id="preset-start-command"
              className="font-mono"
              onChange={(event) =>
                onOptionChange({ command: event.currentTarget.value })
              }
              placeholder="Optional command(s) separated by ;"
              value={option.command ?? ""}
            />
            <FieldDescription>
              Executed when players join the world. Separate multiple commands
              with <code>;</code>.
            </FieldDescription>
          </Field>

          <Field>
            <FieldLabel htmlFor="preset-waiting-image">
              Custom waiting image URL
            </FieldLabel>
            <Input
              id="preset-waiting-image"
              onChange={(event) =>
                onOptionChange({ waitingImageUrl: event.currentTarget.value })
              }
              placeholder="https://..."
              type="url"
              value={option.waitingImageUrl ?? ""}
            />
            <FieldDescription>
              Replaces the &ldquo;Waiting for players...&rdquo; background (16:9
              recommended).
            </FieldDescription>
          </Field>
        </FieldGroup>
      </section>
    </div>
  );
}
