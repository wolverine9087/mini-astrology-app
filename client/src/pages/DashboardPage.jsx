import { useEffect, useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  MapPin,
  Moon,
  Orbit,
  Sparkles,
  Stars,
  Sun,
  UserRound
} from "lucide-react";
import api from "../api/client.js";
import PlanetTable from "../components/PlanetTable.jsx";

export default function DashboardPage({ user }) {
  const [form, setForm] = useState({ fullName: user.name, birthDate: "", birthTime: "", placeOfBirth: "" });
  const [report, setReport] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const now = new Date();
  const maxBirthDate = new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 10);

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function loadHistory() {
    try {
      const { data } = await api.get("/reports");
      setHistory(data.reports);
    } catch {
      setHistory([]);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  async function generate(event) {
    event.preventDefault();
    setError("");
    setReport(null);
    setLoading(true);

    try {
      const { data } = await api.post("/reports/generate", form);
      setReport(data.report);
      loadHistory();
    } catch (err) {
      setError(err.response?.data?.message || "Could not generate the report. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function openReport(id) {
    try {
      const { data } = await api.get(`/reports/${id}`);
      setReport(data.report);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err.response?.data?.message || "Could not load report.");
    }
  }

  return (
    <main className="dashboard">
      <section className="dash-heading">
        <div>
          <div className="eyebrow"><Sparkles size={14} /> YOUR COSMIC BLUEPRINT</div>
          <h1>Generate your <em>birth report.</em></h1>
          <p>Enter your birth details and let the stars tell their story.</p>
        </div>
        <div className="moon-badge"><Moon size={32} /></div>
      </section>

      <div className="dash-grid">
        <section className="panel form-panel">
          <div className="panel-title">
            <span className="step">01</span>
            <div><h2>Birth details</h2><p>All fields are required for an accurate chart.</p></div>
          </div>
          <form onSubmit={generate} className="birth-form">
            <label>
              <span><UserRound size={14} /> Full name</span>
              <input name="fullName" value={form.fullName} onChange={update} placeholder="Enter full name" required maxLength="100" />
            </label>
            <div className="two-col">
              <label>
                <span><CalendarDays size={14} /> Date of birth</span>
                <input type="date" name="birthDate" value={form.birthDate} onChange={update} max={maxBirthDate} required />
              </label>
              <label>
                <span><Clock3 size={14} /> Time of birth</span>
                <input type="time" name="birthTime" value={form.birthTime} onChange={update} required />
              </label>
            </div>
            <label>
              <span><MapPin size={14} /> Place of birth</span>
              <input name="placeOfBirth" value={form.placeOfBirth} onChange={update} placeholder="e.g. New Delhi, India" required />
            </label>
            <p className="hint">Tip: Include the city and country so we can locate the correct coordinates.</p>
            {error && <div className="error">{error}</div>}
            <button className="primary-btn full" disabled={loading}>
              {loading ? <><span className="spinner" /> Calculating your chart...</> : <>Generate astrology report <Sparkles size={17} /></>}
            </button>
          </form>
        </section>

        <section className="panel history-panel">
          <div className="panel-title">
            <span className="step">02</span>
            <div><h2>Your reports</h2><p>Previously generated reports.</p></div>
          </div>
          {history.length ? (
            <div className="history-list">
              {history.map(item => (
                <button className="history-item" key={item._id} onClick={() => openReport(item._id)}>
                  <span className="history-icon"><Stars size={17} /></span>
                  <span><b>{item.fullName}</b><small>{item.birthDate} &middot; {item.placeOfBirth}</small></span>
                  <ArrowRight size={16} />
                </button>
              ))}
            </div>
          ) : (
            <div className="empty">
              <div className="empty-icon"><Orbit size={25} /></div>
              <b>No reports yet</b>
              <span>Your generated reports will appear here.</span>
            </div>
          )}
        </section>
      </div>

      {report && (
        <section className="panel report-panel" id="report">
          <div className="report-head">
            <div>
              <div className="eyebrow"><Sparkles size={14} /> YOUR ASTROLOGY REPORT</div>
              <h2>{report.fullName}</h2>
              <p>{report.birthDate} &middot; {report.birthTime} &middot; {report.placeOfBirth}</p>
            </div>
            <div className="report-mark"><Sun size={26} /></div>
          </div>
          <div className="report-meta">
            <span><MapPin size={14} /> {report.location?.name || report.placeOfBirth}{report.location?.country ? `, ${report.location.country}` : ""}</span>
            <span><Clock3 size={14} /> UTC {report.timezone || "\u2014"}</span>
          </div>
          <h3 className="section-label">Planetary positions</h3>
          <PlanetTable output={report.apiResponse} />
          <p className="disclaimer">
            Astrology is a traditional belief system and should be used for entertainment and self-reflection, not as scientific or professional advice.
          </p>
        </section>
      )}
    </main>
  );
}
