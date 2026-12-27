import { useMutation } from "convex/react";
import { Check, Code2, Copy, RotateCcw, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { api } from "@/convex/_generated/api";
import type { Doc } from "@/convex/_generated/dataModel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { getErrorMessage } from "@/lib/errors";
import {
  DEFAULT_PRESET_NAME_FORMAT,
  PRESET_FLAGS,
  buildPresetFiles,
  countEnabledPresetFlags,
  formatPresetMinutesInput,
  getBasePreset,
  getDefaultPreset,
  parsePreset,
  parsePresetMinutesInput,
  setPresetFlag,
  type Preset,
} from "@/lib/presets";
import { cn } from "@/lib/utils";
import { BasePresetFlagsSection } from "./BasePresetFlagsSection";
import { BasePresetSettingsSection } from "./BasePresetSettingsSection";

type PresetEditorTab = "settings" | "flags" | "json";

// Example seed for the room name preview.
const PREVIEW_SEED = {
  seedNumber: 10,
  type: "BURIED_TREASURE",
} as Doc<"seeds">;

export function EditBasePresetDialog({
  settings,
  onClose,
}: {
  settings: Doc<"settings"> | null;
  onClose: () => void;
}) {
  const updateBasePreset = useMutation(api.settings.updateBasePreset);
  const [saved] = useState(() => getBasePreset(settings));
  const [activeTab, setActiveTab] = useState<PresetEditorTab>("settings");
  const [preset, setPreset] = useState(saved.preset);
  const [json, setJson] = useState(() => JSON.stringify(saved.preset, null, 2));
  const [nameFormat, setNameFormat] = useState(saved.nameFormat);
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(() =>
    formatPresetMinutesInput(saved.preset.option.timeLimit ?? 0)
  );
  const [afterFirstCompletionMinutes, setAfterFirstCompletionMinutes] =
    useState(() =>
      formatPresetMinutesInput(saved.preset.option.timeAttack ?? 0)
    );
  const [copiedJson, setCopiedJson] = useState(false);
  const [error, setError] = useState<string>();
  const [isSaving, setIsSaving] = useState(false);

  const previewName =
    buildPresetFiles(preset, nameFormat, 1, [PREVIEW_SEED])[0]?.preset.name ??
    "";
  const jsonInvalid = parsePreset(json) === null;
  const timeLimitInvalid = parsePresetMinutesInput(timeLimitMinutes) === null;
  const afterFirstCompletionInvalid =
    parsePresetMinutesInput(afterFirstCompletionMinutes) === null;
  const enabledFlagCount = countEnabledPresetFlags(preset);
  const hasUnsavedChanges =
    nameFormat !== saved.nameFormat ||
    JSON.stringify(preset) !== JSON.stringify(saved.preset);

  const applyPreset = (next: Preset, syncTimeInputs = false) => {
    setPreset(next);
    setJson(JSON.stringify(next, null, 2));
    if (syncTimeInputs) {
      setTimeLimitMinutes(formatPresetMinutesInput(next.option.timeLimit ?? 0));
      setAfterFirstCompletionMinutes(
        formatPresetMinutesInput(next.option.timeAttack ?? 0)
      );
    }
  };

  const handleOptionChange = (patch: Partial<Preset["option"]>) => {
    applyPreset({
      ...preset,
      option: {
        ...preset.option,
        ...patch,
      },
    });
  };

  const handleTimeLimitMinutesChange = (value: string) => {
    setTimeLimitMinutes(value);
    const seconds = parsePresetMinutesInput(value);
    if (seconds !== null) {
      handleOptionChange({ timeLimit: seconds });
    }
  };

  const handleAfterFirstCompletionMinutesChange = (value: string) => {
    setAfterFirstCompletionMinutes(value);
    const seconds = parsePresetMinutesInput(value);
    if (seconds !== null) {
      handleOptionChange({ timeAttack: seconds });
    }
  };

  const handleJsonChange = (raw: string) => {
    setJson(raw);
    const parsed = parsePreset(raw);
    if (parsed) {
      setPreset(parsed);
      setTimeLimitMinutes(
        formatPresetMinutesInput(parsed.option.timeLimit ?? 0)
      );
      setAfterFirstCompletionMinutes(
        formatPresetMinutesInput(parsed.option.timeAttack ?? 0)
      );
    }
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(json);
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      setError("Could not copy preset JSON to clipboard.");
    }
  };

  const save = async () => {
    if (jsonInvalid || timeLimitInvalid || afterFirstCompletionInvalid) {
      return;
    }

    setError(undefined);
    setIsSaving(true);
    try {
      await updateBasePreset({
        preset: JSON.stringify(preset),
        presetNameFormat: nameFormat,
      });
      onClose();
    } catch (saveError) {
      setError(getErrorMessage(saveError, "Could not save this preset"));
    } finally {
      setIsSaving(false);
    }
  };

  const tabs: Array<{
    id: PresetEditorTab;
    label: string;
    badge?: string;
    hasError?: boolean;
  }> = [
    {
      id: "settings",
      label: "Room settings",
      hasError: timeLimitInvalid || afterFirstCompletionInvalid,
    },
    {
      id: "flags",
      label: "Flags",
      badge: `${enabledFlagCount}/${PRESET_FLAGS.length}`,
    },
    { id: "json", label: "JSON", hasError: jsonInvalid },
  ];

  return (
    <DialogContent className="flex max-h-[90svh] flex-col gap-0 overflow-hidden p-0 sm:max-w-4xl">
      <div className="border-b px-5 pt-5 pb-3">
        <DialogHeader className="pr-8">
          <div className="flex flex-wrap items-center gap-2">
            <DialogTitle className="text-base">Base room preset</DialogTitle>
            {hasUnsavedChanges && (
              <Badge variant="outline" className="text-muted-foreground">
                Unsaved changes
              </Badge>
            )}
          </div>
          <DialogDescription>
            Shared MCSR Ranked room settings inherited by every league&apos;s{" "}
            <code>.rsp</code> export.
          </DialogDescription>
        </DialogHeader>

        <div
          aria-label="Base preset editor sections"
          className="mt-4 flex flex-wrap items-center gap-1"
          role="tablist"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                aria-selected={active}
                className={cn(
                  "inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "bg-secondary text-secondary-foreground"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                )}
                onClick={() => setActiveTab(tab.id)}
                role="tab"
                type="button"
              >
                {tab.id === "settings" && (
                  <SlidersHorizontal className="size-3.5" />
                )}
                {tab.id === "json" && <Code2 className="size-3.5" />}
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="rounded-full bg-background/80 px-1.5 py-0.5 font-mono text-[0.65rem] text-muted-foreground tabular-nums">
                    {tab.badge}
                  </span>
                )}
                {tab.hasError && (
                  <span
                    aria-label="Has validation error"
                    className="size-1.5 rounded-full bg-destructive"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4">
        {activeTab === "settings" && (
          <BasePresetSettingsSection
            afterFirstCompletionInvalid={afterFirstCompletionInvalid}
            afterFirstCompletionMinutes={afterFirstCompletionMinutes}
            nameFormat={nameFormat}
            onAfterFirstCompletionMinutesChange={
              handleAfterFirstCompletionMinutesChange
            }
            onNameFormatChange={setNameFormat}
            onOptionChange={handleOptionChange}
            onTimeLimitMinutesChange={handleTimeLimitMinutesChange}
            preset={preset}
            previewName={previewName}
            timeLimitInvalid={timeLimitInvalid}
            timeLimitMinutes={timeLimitMinutes}
          />
        )}

        {activeTab === "flags" && (
          <BasePresetFlagsSection
            onToggleFlag={(flag, enabled) =>
              applyPreset(setPresetFlag(preset, flag, enabled))
            }
            preset={preset}
          />
        )}

        {activeTab === "json" && (
          <Field data-invalid={jsonInvalid}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge variant={jsonInvalid ? "destructive" : "secondary"}>
                  {jsonInvalid ? "Invalid preset JSON" : "Valid preset"}
                </Badge>
                <FieldDescription>
                  Edit directly or paste a full <code>.rsp</code> file.
                </FieldDescription>
              </div>
              <div className="flex items-center gap-1.5">
                <Button
                  disabled={jsonInvalid}
                  onClick={() => setJson(JSON.stringify(preset, null, 2))}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  Format
                </Button>
                <Button
                  onClick={() => void handleCopyJson()}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  {copiedJson ? (
                    <>
                      <Check className="size-3.5" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" />
                      Copy JSON
                    </>
                  )}
                </Button>
              </div>
            </div>

            <Textarea
              aria-invalid={jsonInvalid}
              className="min-h-[26rem] font-mono text-xs"
              onChange={(event) => handleJsonChange(event.currentTarget.value)}
              value={json}
            />
            <FieldError>
              {jsonInvalid &&
                "JSON must be valid and include option.flag.list."}
            </FieldError>
          </Field>
        )}
      </div>

      <div className="border-t bg-muted/20 px-5 py-3">
        {error && <FieldError className="mb-2">{error}</FieldError>}
        <DialogFooter>
          <Button
            className="sm:mr-auto"
            disabled={isSaving}
            onClick={() => {
              applyPreset(getDefaultPreset(), true);
              setNameFormat(DEFAULT_PRESET_NAME_FORMAT);
              setError(undefined);
            }}
            type="button"
            variant="ghost"
          >
            <RotateCcw className="size-3.5" />
            Reset to defaults
          </Button>
          <Button
            disabled={isSaving}
            onClick={onClose}
            type="button"
            variant="outline"
          >
            Cancel
          </Button>
          <Button
            disabled={
              isSaving ||
              jsonInvalid ||
              timeLimitInvalid ||
              afterFirstCompletionInvalid
            }
            onClick={() => void save()}
            type="button"
          >
            {isSaving ? "Saving..." : "Save preset"}
          </Button>
        </DialogFooter>
      </div>
    </DialogContent>
  );
}
