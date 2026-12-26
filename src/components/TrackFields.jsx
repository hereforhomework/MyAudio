import { Description, Input, Label, TextArea, TextField } from '@heroui/react';
import { allArtists } from '../lib/tracks.js';

export function Field({ label, hint, children, ...props }) {
  return (
    <TextField fullWidth {...props}>
      <Label>{label}</Label>
      {children}
      {hint && <Description>{hint}</Description>}
    </TextField>
  );
}

export function TrackFields({ fields, setField, tracks }) {
  const bind = (name) => ({ value: fields[name], onChange: (value) => setField(name, value) });
  return (
    <>
      <Field label="Title" isRequired {...bind('title')}><Input /></Field>
      <Field label="Artist" {...bind('artist')}><Input list="artists" /></Field>
      <datalist id="artists">{allArtists(tracks).map((name) => <option key={name} value={name} />)}</datalist>
      <Field label="Tags" hint="Separate tags with commas." {...bind('tags')}><Input /></Field>
      <Field label="Description" {...bind('description')}><TextArea rows={5} /></Field>
    </>
  );
}
