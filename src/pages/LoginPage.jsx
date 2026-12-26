import { useState } from 'react';
import { Button, Input, Label, TextField } from '@heroui/react';
import Brand from '../components/Brand.jsx';
import Cover from '../components/Cover.jsx';
import { login } from '../lib/library.js';

export default function LoginPage({ config, error, onLogin }) {
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const missing = config && !config.supabase?.url;

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setMessage('Checking…');
    try {
      await login(password);
      onLogin();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="login">
      <Cover seed="MyAudio" className="login__art" />
      <form id="login" onSubmit={submit} className="login__form">
        <h1 className="login__brand"><Brand /></h1>
        <TextField type="password" isRequired fullWidth value={password} onChange={setPassword}>
          <Label>Password</Label>
          <Input autoComplete="current-password" />
        </TextField>
        <Button type="submit" size="lg" fullWidth isDisabled={!config || missing || busy}>Log in</Button>
        <p role="status" className="login__message">
          {missing ? 'Supabase is not connected yet. See "First-time setup" in README.md.' : message || error}
        </p>
      </form>
    </main>
  );
}
