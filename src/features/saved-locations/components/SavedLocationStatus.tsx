import type { SavedLocation } from '../../../shared/types/savedLocation';

interface SavedLocationStatusProps {
  status: SavedLocation['status'];
  error?: string;
}

export function SavedLocationStatus({ status, error }: SavedLocationStatusProps) {
  if (status === 'loading') {
    return <p className="saved-locations__status">Loading weather...</p>;
  }

  if (status === 'error') {
    return (
      <p className="saved-locations__error" role="alert">
        {error || 'Failed to load weather'}
      </p>
    );
  }

  if (status === 'idle') {
    return <p className="saved-locations__status">Weather not loaded yet.</p>;
  }

  return null;
}
