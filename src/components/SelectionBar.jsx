import { Button, buttonVariants } from '@heroui/react';

// Stays at the top of the library while audio is being selected.
export default function SelectionBar({ selected, shown, onChange }) {
  const allShown = shown.length > 0 && shown.every((t) => selected.includes(t.id));
  const shownIds = shown.map((t) => t.id);
  const toggleAll = () => onChange(allShown
    ? selected.filter((id) => !shownIds.includes(id))
    : [...new Set([...selected, ...shownIds])]);

  return (
    <div className="selection-bar">
      <span className="selection-bar__count" role="status">{selected.length} selected</span>
      <Button variant="ghost" size="sm" onPress={toggleAll}>{allShown ? 'Clear all' : 'Select all'}</Button>
      <Button variant="ghost" size="sm" onPress={() => onChange(null)}>Cancel</Button>
      {selected.length > 0 && <a href="#/bulk" className={buttonVariants({ size: 'sm' })}>Edit</a>}
    </div>
  );
}
