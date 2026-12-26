import { useState } from 'react';
import { Button, Spinner } from '@heroui/react';
import { FileMusic } from 'lucide-react';
import StatusAlert from '../components/StatusAlert.jsx';
import { TrackFields } from '../components/TrackFields.jsx';
import { useTrackForm } from '../hooks/useTrackForm.js';
import { TYPES, upload } from '../lib/library.js';

const EMPTY = { title: '', artist: '', tags: '', description: '' };

export default function UploadPage({ tracks, onUploaded }) {
  const form = useTrackForm(EMPTY);
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);

  const choose = (next) => {
    if (!next) return;
    setFile(next);
    form.setFields((f) => ({ ...f, title: f.title || next.name.replace(/\.[^.]+$/, '') }));
  };

  const drop = (event) => {
    event.preventDefault();
    setDragging(false);
    choose(event.dataTransfer.files[0]);
  };

  const submit = (event) => {
    event.preventDefault();
    if (!file) return form.setStatus({ text: 'Choose a file first.', tone: 'warning' });
    form.send(async (fields) => {
      const progress = (percent) =>
        form.setStatus({ text: `Uploading ${percent}%… keep this page open and the screen on.`, tone: 'default' });
      progress(0);
      onUploaded(await upload({ ...fields, file }, progress));
      setFile(null);
      form.setFields(EMPTY);
    }, 'Uploaded. It is in your library now.');
  };

  return (
    <div className="page page--narrow">
      <header className="page__header"><h1 className="page__title">Upload</h1></header>
      <form id="upload" onSubmit={submit} className="form">
        <label className={dragging ? 'dropzone dropzone--over' : 'dropzone'} onDrop={drop}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)}>
          <FileMusic className="dropzone__icon" />
          <span className="dropzone__name">{file ? file.name : 'Choose an audio file'}</span>
          <span className="dropzone__hint">{Object.keys(TYPES).join(', ')}, up to 50 MB</span>
          <input type="file" className="dropzone__input" accept={Object.keys(TYPES).map((t) => `.${t}`).join(',')}
            onChange={(e) => { choose(e.target.files[0]); e.target.value = ''; }} />
        </label>
        <TrackFields fields={form.fields} setField={form.setField} tracks={tracks} />
        <StatusAlert {...form.status} />
        <div className="form__actions">
          <Button type="submit" size="lg" isDisabled={form.busy}>
            {form.busy && <Spinner size="sm" color="current" />}
            Upload
          </Button>
        </div>
      </form>
    </div>
  );
}
