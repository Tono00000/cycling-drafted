import Link from "next/link";
import { SignupForm } from "../forms";

export default function Signup() {
  return (
    <div className="narrow">
      <h1>Create your account</h1>
      <SignupForm />
      <p>Have an account? <Link href="/login">Log in</Link></p>
    </div>
  );
}
