import { useState } from 'react';

// State shared by the Upload and Edit forms: fields, progress and errors.
export function useTrackForm(initial) {
  const [fields, setFields] = useState(initial);
  const [status, setStatus] = useState({ text: '', tone: 'default' });
  const [busy, setBusy] = useState(false);

  const setField = (name, value) => setFields((f) => ({ ...f, [name]: value }));

  // Runs "save" with the trimmed fields and shows how it went.
  const send = async (save, doneText) => {
    setBusy(true);
    setStatus({ text: 'Saving…', tone: 'default' });
    try {
      const trimmed = Object.fromEntries(Object.entries(fields).map(([name, value]) => [name, value.trim()]));
      await save(trimmed);
      setStatus({ text: doneText, tone: 'success' });
    } catch (err) {
      setStatus({ text: err.message, tone: 'danger' });
    } finally {
      setBusy(false);
    }
  };

  return { fields, setFields, setField, status, setStatus, busy, send };
}
