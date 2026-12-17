import { PrimaryButton } from '../common/PrimaryButton';

export function SaveAvailabilityButton({ isDirty, isSaving, onClick }) {
  return (
    <PrimaryButton
      type="button"
      className="btn--auto"
      disabled={!isDirty || isSaving}
      loading={isSaving}
      onClick={onClick}
      style={{ height: '38px', fontSize: '13px', padding: '0 16px' }}
    >
      {isSaving ? 'Saving...' : 'Save availability'}
    </PrimaryButton>
  );
}
