import { useMutation } from "convex/react";
import { type FormEvent, useState } from "react";
import { api } from "@/convex/_generated/api";
import type { Doc } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import {
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { getErrorMessage } from "@/lib/errors";
import {
  formatPresetMinutesInput,
  getLeagueTimeLimit,
  getLeagueTimeLimitAfterFirstCompletion,
  parsePresetMinutesInput,
  type Preset,
} from "@/lib/presets";

export function EditLeaguePresetDialog({
  league,
  basePreset,
  onClose,
}: {
  league: Doc<"leagues">;
  basePreset?: Preset;
  onClose: () => void;
}) {
  const updateLeaguePreset = useMutation(api.leagues.updateLeaguePreset);
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(() =>
    formatPresetMinutesInput(getLeagueTimeLimit(league, basePreset))
  );
  const [afterFirstCompletionMinutes, setAfterFirstCompletionMinutes] =
    useState(() =>
      formatPresetMinutesInput(
        getLeagueTimeLimitAfterFirstCompletion(league, basePreset)
      )
    );
  const [error, setError] = useState<string>();
  const [isSaving, setIsSaving] = useState(false);

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const presetTimeLimit = parsePresetMinutesInput(timeLimitMinutes);
    const presetTimeLimitAfterFirstCompletion = parsePresetMinutesInput(
      afterFirstCompletionMinutes
    );

    if (
      presetTimeLimit === null ||
      presetTimeLimitAfterFirstCompletion === null
    ) {
      setError("Time limits must be 0 or greater.");
      return;
    }

    setError(undefined);
    setIsSaving(true);
    try {
      await updateLeaguePreset({
        leagueId: league._id,
        presetTimeLimit,
        presetTimeLimitAfterFirstCompletion,
      });
      onClose();
    } catch (saveError) {
      setError(getErrorMessage(saveError, "Could not save this preset"));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{league.leagueName} preset</DialogTitle>
      </DialogHeader>

      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => void save(event)}
      >
        <FieldGroup>
          <Field data-invalid={Boolean(error)}>
            <FieldLabel htmlFor="league-preset-time-limit">
              Time limit (minutes)
            </FieldLabel>
            <Input
              id="league-preset-time-limit"
              min={0}
              onChange={(event) =>
                setTimeLimitMinutes(event.currentTarget.value)
              }
              placeholder="0"
              step="any"
              type="number"
              value={timeLimitMinutes}
            />
            <FieldDescription>
              Maximum match length. Set to 0 or leave empty for no limit.
            </FieldDescription>
          </Field>

          <Field data-invalid={Boolean(error)}>
            <FieldLabel htmlFor="league-preset-time-limit-after-first-completion">
              Time limit after 1st completion (minutes)
            </FieldLabel>
            <Input
              id="league-preset-time-limit-after-first-completion"
              min={0}
              onChange={(event) =>
                setAfterFirstCompletionMinutes(event.currentTarget.value)
              }
              placeholder="0"
              step="any"
              type="number"
              value={afterFirstCompletionMinutes}
            />
            <FieldDescription>
              Countdown after the first completion (e.g. 5.5 for 5 min 30 sec).
              Set to 0 or leave empty for no limit.
            </FieldDescription>
          </Field>
        </FieldGroup>

        <FieldError>{error}</FieldError>

        <DialogFooter>
          <Button
            disabled={isSaving}
            onClick={onClose}
            type="button"
            variant="outline"
          >
            Cancel
          </Button>
          <Button disabled={isSaving} type="submit">
            {isSaving ? "Saving..." : "Save"}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
