interface SavedLocationActionsProps {
  name: string;
  isLoading: boolean;
  onRefresh: () => void;
  onRemove: () => void;
}

export function SavedLocationActions({
  name,
  isLoading,
  onRefresh,
  onRemove,
}: SavedLocationActionsProps) {
  return (
    <div className="saved-locations__actions">
      <button
        type="button"
        className="saved-locations__refresh"
        onClick={onRefresh}
        disabled={isLoading}
        aria-label={`Refresh ${name}`}
      >
        {isLoading ? 'Updating...' : 'Refresh'}
      </button>

      <button
        type="button"
        className="saved-locations__remove"
        onClick={onRemove}
        aria-label={`Remove ${name}`}
      >
        Remove
      </button>
    </div>
  );
}
