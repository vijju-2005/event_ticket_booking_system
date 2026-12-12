import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  if (user) return <Navigate to="/events" replace />;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    try { await login(email, password); navigate("/events"); }
    catch (e: unknown) { setError(axiosError(e, "Login failed")); }
  };
  return <AuthForm title="Login" submit={submit} error={error}>
    <Input label="Email" type="email" value={email} onChange={setEmail} />
    <Input label="Password" type="password" value={password} onChange={setPassword} />
  </AuthForm>;
}

export function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  if (user) return <Navigate to="/events" replace />;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (password !== confirmPassword) { setError("Passwords do not match"); return; }
    try { await register(name, email, password, confirmPassword); navigate("/events"); }
    catch (e: unknown) { setError(axiosError(e, "Registration failed")); }
  };
  return <AuthForm title="Create account" submit={submit} error={error}>
    <Input label="Name" value={name} onChange={setName} />
    <Input label="Email" type="email" value={email} onChange={setEmail} />
    <Input label="Password" type="password" value={password} onChange={setPassword} />
    <Input label="Confirm password" type="password" value={confirmPassword} onChange={setConfirmPassword} />
  </AuthForm>;
}

function AuthForm({ title, submit, error, children }: { title: string; submit: (event: FormEvent) => void; error: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-md px-4 py-12">
      <form onSubmit={submit} className="rounded-xl border bg-white p-6 shadow-sm">
        <h1 className="mb-6 text-2xl font-bold">{title}</h1>
        {error && <p role="alert" className="mb-4 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <div className="space-y-4">{children}</div>
        <button className="mt-6 w-full rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white" type="submit">{title}</button>
        <p className="mt-4 text-center text-sm text-slate-600">
          {title === "Login" ? <>New here? <Link className="text-indigo-600" to="/register">Register</Link></> : <>Already registered? <Link className="text-indigo-600" to="/login">Login</Link></>}
        </p>
      </form>
    </main>
  );
}

function Input({ label, value, onChange, type = "text" }: { label: string; value: string; onChange: (value: string) => void; type?: string }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" type={type} value={value} onChange={(event) => onChange(event.target.value)} required />
    </label>
  );
}

function axiosError(error: unknown, fallback: string) {
  if (typeof error === "object" && error && "response" in error) {
    const response = (error as { response?: { data?: { message?: string } } }).response;
    if (response?.data?.message) return response.data.message;
  }
  return fallback;
}
