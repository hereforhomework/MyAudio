import { useState } from 'react';
import { Button, Input, Spinner, ToggleButton, buttonVariants } from '@heroui/react';
import EmptyState from '../components/EmptyState.jsx';
import StatusAlert from '../components/StatusAlert.jsx';
import { Field } from '../components/TrackFields.jsx';
import { useTrackForm } from '../hooks/useTrackForm.js';
import { saveTracks } from '../lib/library.js';
import { allArtists, allTags, countLabel } from '../lib/tracks.js';

const EMPTY = { artist: '', addTags: '' };

export default function BulkEditPage({ tracks, ids, onSaved, onDone }) {
  const form = useTrackForm(EMPTY);
  const [removeTags, setRemoveTags] = useState([]);
  const [saved, setSaved] = useState(false);
  const chosen = tracks.filter((t) => ids.includes(t.id));
  const tags = allTags(chosen);

  if (!chosen.length) return <EmptyState>Nothing selected. Go to the library and press Select.</EmptyState>;

  const submit = (event) => {
    event.preventDefault();
    if (!form.fields.artist.trim() && !form.fields.addTags.trim() && !removeTags.length) {
      return form.setStatus({ text: 'Fill in an artist, or choose tags to add or remove.', tone: 'warning' });
    }
    form.send(async (fields) => {
      onSaved(await saveTracks(chosen.map((t) => t.id), { ...fields, removeTags }));
      form.setFields(EMPTY);
      setRemoveTags([]);
      setSaved(true);
    }, `Saved ${countLabel(chosen.length)}.`);
  };

  return (
    <div className="page page--narrow">
      <header className="page__header"><h1 className="page__title">Edit {countLabel(chosen.length)}</h1></header>
      <form id="bulk" onSubmit={submit} className="form">
        <details className="bulk__list">
          <summary className="bulk__summary">Show selected audio</summary>
          <ul className="bulk__titles">{chosen.map((t) => <li key={t.id}>{t.title}</li>)}</ul>
        </details>
        <Field label="Artist" hint="Leave empty to keep each audio's artist." value={form.fields.artist}
          onChange={(value) => form.setField('artist', value)}>
          <Input list="artists" />
        </Field>
        <datalist id="artists">{allArtists(tracks).map((name) => <option key={name} value={name} />)}</datalist>
        <Field label="Add tags" hint="Separate tags with commas." value={form.fields.addTags}
          onChange={(value) => form.setField('addTags', value)}>
          <Input />
        </Field>
        {tags.length > 0 && (
          <div role="group" aria-labelledby="remove-tags">
            <p id="remove-tags" className="bulk__label">Remove tags</p>
            <div className="bulk__tags">
              {tags.map((name) => (
                <ToggleButton key={name} size="sm" isSelected={removeTags.includes(name)}
                  onChange={(on) => setRemoveTags((all) => (on ? [...all, name] : all.filter((t) => t !== name)))}>
                  {name}
                </ToggleButton>
              ))}
            </div>
          </div>
        )}
        <StatusAlert {...form.status} />
        <div className="form__actions">
          {/* Keeps the selection if nothing was saved, so it can still be changed. */}
          <a href="#/" onClick={() => saved && onDone()} className={buttonVariants({ variant: 'ghost', size: 'lg' })}>Back to library</a>
          <Button type="submit" size="lg" isDisabled={form.busy}>
            {form.busy && <Spinner size="sm" color="current" />}
            Save
          </Button>
        </div>
      </form>
    </div>
  );
}
