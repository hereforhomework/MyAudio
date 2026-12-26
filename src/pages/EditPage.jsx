import { Button, Spinner, buttonVariants } from '@heroui/react';
import StatusAlert from '../components/StatusAlert.jsx';
import { TrackFields } from '../components/TrackFields.jsx';
import { useTrackForm } from '../hooks/useTrackForm.js';
import { saveTrack } from '../lib/library.js';
import { trackHref } from '../lib/tracks.js';

export default function EditPage({ tracks, track, onSaved }) {
  const form = useTrackForm({
    title: track.title, artist: track.artist || '', tags: track.tags.join(', '), description: track.description,
  });

  const submit = (event) => {
    event.preventDefault();
    form.send(async (fields) => onSaved(await saveTrack(track.id, fields)),
      'Saved.');
  };

  return (
    <div className="page page--narrow">
      <header className="page__header"><h1 className="page__title">Edit audio</h1></header>
      <form id="edit" onSubmit={submit} className="form">
        <TrackFields fields={form.fields} setField={form.setField} tracks={tracks} />
        <StatusAlert {...form.status} />
        <div className="form__actions">
          <a href={trackHref(track)} className={buttonVariants({ variant: 'ghost', size: 'lg' })}>Back to audio</a>
          <Button type="submit" size="lg" isDisabled={form.busy}>
            {form.busy && <Spinner size="sm" color="current" />}
            Save
          </Button>
        </div>
      </form>
    </div>
  );
}
