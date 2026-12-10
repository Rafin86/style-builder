import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { TextInput } from 'react-native';

import { Body, Button, Card, Screen, Title } from '@/components/ui';
import { account, type AccountUser } from '@/services/account';
import { syncAfterSignIn } from '@/state/sync';
import { font, radius, usePalette } from '@/state/theme';

/** Sign in with an emailed code so your closet and level follow you to any phone. */
export default function Account() {
  const p = usePalette();
  const [user, setUser] = useState<AccountUser | null>(null);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    account.currentUser().then(setUser).catch(() => {});
  }, []);

  const input = { color: p.text, backgroundColor: p.surface, borderColor: p.surfaceRaised, borderWidth: 1, borderRadius: radius.md, padding: 12, fontSize: font.md };

  const step = async (fn: () => Promise<void>) => {
    setBusy(true);
    setNote(null);
    try {
      await fn();
    } catch (e) {
      setNote(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <Title>Your account</Title>
      {account.mode === 'phone' ? (
        <Card>
          <Body>Saved on this phone</Body>
          <Body muted>Your closet, level and colours are saved here and backed up on this phone. Signing in to keep them across phones turns on once the cloud account is connected.</Body>
        </Card>
      ) : user ? (
        <Card>
          <Body>Signed in as {user.email}</Body>
          <Body muted>Your closet, level and colours save to your account a moment after each change.</Body>
          <Button label="Sign out" kind="secondary" disabled={busy} onPress={() => step(async () => { await account.signOut(); setUser(null); })} />
        </Card>
      ) : (
        <Card>
          <Body>Sign in with your email</Body>
          <Body muted>We email you a six-digit code. No password.</Body>
          <TextInput style={input} value={email} onChangeText={setEmail} placeholder="you@example.com" placeholderTextColor={p.textMuted} autoCapitalize="none" keyboardType="email-address" />
          {sent && <TextInput style={input} value={code} onChangeText={setCode} placeholder="Six-digit code" placeholderTextColor={p.textMuted} keyboardType="number-pad" maxLength={6} />}
          {!sent ? (
            <Button label="Email me a code" disabled={busy || !email.includes('@')} onPress={() => step(async () => { await account.sendCode(email.trim()); setSent(true); })} />
          ) : (
            <Button
              label="Sign in"
              disabled={busy || code.length < 6}
              onPress={() =>
                step(async () => {
                  const u = await account.verifyCode(email.trim(), code.trim());
                  setUser(u);
                  const how = await syncAfterSignIn();
                  setNote(how === 'restored' ? 'Welcome back. Your saved progress is loaded.' : 'Your progress from this phone is now saved to your account.');
                })
              }
            />
          )}
        </Card>
      )}
      {note && <Body>{note}</Body>}
      <Button label="Back" kind="secondary" onPress={() => router.back()} />
    </Screen>
  );
}
