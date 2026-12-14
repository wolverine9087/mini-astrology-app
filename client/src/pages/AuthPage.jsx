import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Moon, ShieldCheck, Sparkles, Stars } from "lucide-react";
import api from "../api/client.js";

export default function AuthPage({ mode, setUser }) {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const register = mode === "register";

  function change(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { data } = await api.post(`/auth/${register ? "register" : "login"}`, form);
      setUser(data.user);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-layout">
      <section className="auth-copy">
        <div className="eyebrow"><Stars size={15} /> THE UNIVERSE, DECODED</div>
        <h1>Your story is<br /><em>written in the stars.</em></h1>
        <p>Discover a personal snapshot of the sky at the exact moment you were born.</p>
        <div className="orbital-art">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="planet"><Moon size={43} /></div>
          <span className="star s1">&#10022;</span>
          <span className="star s2">&#10023;</span>
          <span className="star s3">&#10022;</span>
        </div>
      </section>

      <section className="auth-card">
        <div className="card-symbol"><Sparkles size={22} /></div>
        <h2>{register ? "Create your account" : "Welcome back"}</h2>
        <p className="muted">
          {register ? "Start your journey through the cosmos." : "Sign in to access your astrology reports."}
        </p>
        <form onSubmit={submit}>
          {register && (
            <label>
              Full name
              <input name="name" value={form.name} onChange={change} placeholder="Your name" required maxLength="80" />
            </label>
          )}
          <label>
            Email address
            <input type="email" name="email" value={form.email} onChange={change} placeholder="you@example.com" required />
          </label>
          <label>
            Password
            <input type="password" name="password" value={form.password} onChange={change} placeholder="At least 8 characters" minLength="8" required />
          </label>
          {error && <div className="error">{error}</div>}
          <button className="primary-btn full" disabled={loading}>
            {loading ? "Please wait..." : register ? "Create account" : "Sign in"}
            <ArrowRight size={17} />
          </button>
        </form>
        <p className="switch-auth">
          {register ? "Already have an account?" : "New to Celestia?"}{" "}
          <Link to={register ? "/login" : "/register"}>{register ? "Sign in" : "Create account"}</Link>
        </p>
        <div className="secure-note"><ShieldCheck size={14} /> Your birth details are private to your account.</div>
      </section>
    </main>
  );
}
