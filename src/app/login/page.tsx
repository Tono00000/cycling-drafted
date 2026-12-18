import Link from "next/link";
import { LoginForm } from "../forms";

export default function Login() {
  return (
    <div className="narrow">
      <h1>Log in</h1>
      <LoginForm />
      <p>No account? <Link href="/signup">Sign up</Link></p>
    </div>
  );
}
