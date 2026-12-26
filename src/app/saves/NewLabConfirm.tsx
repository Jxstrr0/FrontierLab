// The question before a new lab takes over the autosave (New game, Quick start
// and a scenario). Anything that would lose progress asks first (SCREENS §26).
import { Confirm } from '../components';
import { slotMeta } from '../saves';

/** True when the autosave holds a lab, whichever slot was written last. */
export const newLabAsks = (): boolean => slotMeta('auto') !== null;

export function NewLabConfirm(p: {
  title: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const auto = slotMeta('auto');
  const name = auto ? `${auto.bankName} (${auto.date})` : 'your lab';
  return (
    <Confirm
      title={p.title}
      body={`This starts a new lab and takes over the autosave of ${name}. To keep that one, cancel, load it and save it to a slot first.`}
      confirmLabel={p.confirmLabel}
      onConfirm={p.onConfirm}
      onCancel={p.onCancel}
    />
  );
}
