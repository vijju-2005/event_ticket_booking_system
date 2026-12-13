import { useState, type FormEvent, type ReactNode } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { TextInput } from "../components/FormField";
import { useToast } from "../components/Toast";
import { useAuth } from "../context/AuthContext";

type Errors = { name?: string; email?: string; password?: string; confirmPassword?: string };

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const notify = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  if (user) return <Navigate to="/events" replace />;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const next: Errors = {};
    if (!email.trim()) next.email = "Please enter your email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email address.";
    if (!password) next.password = "Please enter your password.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setSubmitting(true);
    try { await login(email.trim(), password); navigate("/events"); }
    catch (e: unknown) { notify("error", axiosError(e, "Login failed. Please try again.")); }
    finally { setSubmitting(false); }
  };
  return <AuthForm title="Welcome back" subtitle="Log in to pick up where the good times start." submit={submit} footer={<>New to Evently? <Link className="font-bold text-indigo-700 hover:text-indigo-900" to="/register">Create an account</Link></>}>
    <TextInput id="email" label="Email address" type="email" autoComplete="email" placeholder="you@example.com" value={email} error={errors.email} onChange={(e) => { setEmail(e.target.value); setErrors(current => ({ ...current, email: undefined })); }} />
    <TextInput id="password" label="Password" type="password" autoComplete="current-password" placeholder="Your password" value={password} error={errors.password} onChange={(e) => { setPassword(e.target.value); setErrors(current => ({ ...current, password: undefined })); }} />
    <button className="primary-button mt-2 w-full" type="submit" disabled={submitting}>{submitting ? "Logging in…" : "Log in"}</button>
  </AuthForm>;
}

export function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const notify = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  if (user) return <Navigate to="/events" replace />;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const next: Errors = {};
    if (name.trim().length < 2) next.name = "Please enter your name (at least 2 characters).";
    if (!email.trim()) next.email = "Please enter your email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email address.";
    if (password.length < 8) next.password = "Use at least 8 characters.";
    if (!confirmPassword) next.confirmPassword = "Please confirm your password.";
    else if (password !== confirmPassword) next.confirmPassword = "Passwords do not match.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setSubmitting(true);
    try { await register(name.trim(), email.trim(), password, confirmPassword); navigate("/events"); }
    catch (e: unknown) { notify("error", axiosError(e, "Registration failed. Please try again.")); }
    finally { setSubmitting(false); }
  };
  return <AuthForm title="Join Evently" subtitle="Create an account and start making plans." submit={submit} footer={<>Already have an account? <Link className="font-bold text-indigo-700 hover:text-indigo-900" to="/login">Log in</Link></>}>
    <TextInput id="name" label="Your name" autoComplete="name" placeholder="Alex Morgan" value={name} error={errors.name} onChange={(e) => { setName(e.target.value); setErrors(current => ({ ...current, name: undefined })); }} />
    <TextInput id="email" label="Email address" type="email" autoComplete="email" placeholder="you@example.com" value={email} error={errors.email} onChange={(e) => { setEmail(e.target.value); setErrors(current => ({ ...current, email: undefined })); }} />
    <TextInput id="password" label="Password" type="password" autoComplete="new-password" placeholder="At least 8 characters" value={password} error={errors.password} onChange={(e) => { setPassword(e.target.value); setErrors(current => ({ ...current, password: undefined })); }} />
    <TextInput id="confirmPassword" label="Confirm password" type="password" autoComplete="new-password" placeholder="Enter your password again" value={confirmPassword} error={errors.confirmPassword} onChange={(e) => { setConfirmPassword(e.target.value); setErrors(current => ({ ...current, confirmPassword: undefined })); }} />
    <button className="primary-button mt-2 w-full" type="submit" disabled={submitting}>{submitting ? "Creating account…" : "Create account"}</button>
  </AuthForm>;
}

function AuthForm({ title, subtitle, submit, footer, children }: { title: string; subtitle: string; submit: (event: FormEvent) => void; footer: ReactNode; children: ReactNode }) {
  return (
    <main className="mx-auto grid min-h-[calc(100vh-9rem)] max-w-7xl items-center gap-10 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16 lg:px-8 lg:py-12">
      <form noValidate onSubmit={submit} aria-labelledby="auth-title" className="mx-auto w-full max-w-md py-6 lg:mx-0 lg:py-12">
        <p className="text-xs font-bold uppercase tracking-[.16em] text-indigo-700">Your Evently account</p>
        <h1 id="auth-title" className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">{title}</h1>
        <p className="mb-8 mt-2 text-sm leading-6 text-slate-600">{subtitle}</p>
        <div className="space-y-5">{children}</div>
        <div className="my-7 border-t border-slate-200" />
        <p className="text-center text-sm text-slate-600">{footer}</p>
      </form>
      <aside className="auth-editorial-panel relative hidden min-h-[560px] flex-col justify-between overflow-hidden rounded-[2rem] p-10 text-white lg:flex xl:p-12">
        <div className="auth-panel-orb auth-panel-orb-one" aria-hidden="true" />
        <div className="auth-panel-orb auth-panel-orb-two" aria-hidden="true" />
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-lg font-black">e</span>
            <span className="text-sm font-bold tracking-wide text-white/80">A LITTLE MORE LIFE</span>
          </div>
          <h2 className="mt-16 max-w-lg text-4xl font-extrabold leading-[1.12] tracking-tight xl:text-5xl">Good plans make for great stories.</h2>
          <p className="mt-5 max-w-md text-base leading-7 text-slate-300">Find live music, new ideas and local experiences worth making time for.</p>
        </div>
        <div className="relative z-10">
          <div className="mb-6 grid grid-cols-2 gap-3">
            {["Live music", "Arts & culture", "Food & drink", "Talks & workshops"].map((category) => (
              <div key={category} className="rounded-xl border border-white/10 bg-white/[.06] px-4 py-3 text-sm font-medium text-slate-200">{category}</div>
            ))}
          </div>
          <Link className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-indigo-50" to="/events">
            Discover events <span aria-hidden="true">→</span>
          </Link>
        </div>
      </aside>
    </main>
  );
}

function axiosError(error: unknown, fallback: string) {
  if (typeof error === "object" && error && "response" in error) {
    const response = (error as { response?: { data?: { message?: string } } }).response;
    if (response?.data?.message) return response.data.message;
  }
  return fallback;
}
