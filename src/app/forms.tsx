"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { addRiderByLink, login, signup, type FormState } from "./actions";

function Submit({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending}>{pending ? "…" : children}</button>;
}

function Message({ state }: { state: FormState }) {
  if (state?.error) return <p className="error" role="alert">{state.error}</p>;
  if (state?.ok) return <p className="ok" role="status">{state.ok}</p>;
  return null;
}

export function SignupForm() {
  const [state, action] = useActionState(signup, undefined);
  return (
    <form action={action} className="stack">
      <label>Email<input name="email" type="email" required autoComplete="email" /></label>
      <label>Team name<input name="teamName" required minLength={2} maxLength={40} /></label>
      <label>Password<input name="password" type="password" required minLength={8} autoComplete="new-password" /></label>
      <Message state={state} />
      <Submit>Create account</Submit>
    </form>
  );
}

export function LoginForm() {
  const [state, action] = useActionState(login, undefined);
  return (
    <form action={action} className="stack">
      <label>Email<input name="email" type="email" required autoComplete="email" /></label>
      <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
      <Message state={state} />
      <Submit>Log in</Submit>
    </form>
  );
}

export function AddByLinkForm() {
  const [state, action] = useActionState(addRiderByLink, undefined);
  return (
    <form action={action} className="row">
      <input name="pcs" placeholder="procyclingstats.com/rider/…" required aria-label="PCS rider link" />
      <Submit>Add</Submit>
      <Message state={state} />
    </form>
  );
}
