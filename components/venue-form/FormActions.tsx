import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

// Back + submit row shared by the wizard steps and the edit forms.
export function FormActions({
  submitLabel,
  pending = false,
  onBack,
}: {
  submitLabel: string;
  pending?: boolean;
  onBack?: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 pt-2">
      {onBack ? (
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          disabled={pending}
        >
          Back
        </Button>
      ) : (
        <span />
      )}
      <Button type="submit" disabled={pending}>
        {pending && <Spinner data-icon="inline-start" />}
        {submitLabel}
      </Button>
    </div>
  );
}
