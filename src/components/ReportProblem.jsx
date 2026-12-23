import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Send, RefreshCw } from 'lucide-react';
import { api } from '../api';

export default function ReportProblem({ buyerEmail, companyName }) {
  const [category, setCategory] = useState('Offer / Sync Issue');
  const [severity, setSeverity] = useState('Medium');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [myTickets, setMyTickets] = useState([]);
  const [loadingTickets, setLoadingTickets] = useState(false);

  const loadMyTickets = async () => {
    if (!buyerEmail) return;
    setLoadingTickets(true);
    try {
      const res = await api.get(`/support/tickets/mine?reporterEmail=${encodeURIComponent(buyerEmail)}`);
      setMyTickets(Array.isArray(res.data) ? res.data : []);
    } catch {
      setMyTickets([]);
    } finally {
      setLoadingTickets(false);
    }
  };

  useEffect(() => {
    loadMyTickets();
  }, [buyerEmail]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setResult(null);
    try {
      const res = await api.post('/support/tickets', {
        reporterEmail: buyerEmail,
        companyName,
        category,
        severity,
        subject,
        description,
      });
      setResult(res.data);
      setSubject('');
      setDescription('');
      await loadMyTickets();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit report. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const statusBadge = (status) => {
    if (status === 'Resolved') return 'bg-green-100 text-green-800';
    if (status === 'In Progress') return 'bg-blue-100 text-blue-800';
    return 'bg-amber-100 text-amber-800';
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="bg-white rounded-2xl border border-[#C8E6C9] shadow-sm p-6 md:p-8 space-y-6">
        <div className="flex items-start gap-3">
          <AlertTriangle className="text-[#F57C00] shrink-0 mt-1" size={26} />
          <div>
            <h2 className="text-2xl font-bold text-[#1B5E20]">Report a Problem</h2>
            <p className="text-sm text-[#757575]">
              Submit an issue directly to the AgriTrack administrator and track its resolution status below.
            </p>
          </div>
        </div>

        {result && (
          <div className="bg-[#E8F5E9] border border-[#4CAF50] text-[#1B5E20] p-4 rounded-xl flex items-start gap-3 text-sm">
            <CheckCircle2 className="shrink-0 mt-0.5" size={18} />
            <div>
              <strong>Report Submitted — Ticket {result.ticket?.id}</strong>
              <p className="mt-0.5">
                {result.emailSent
                  ? 'The admin has been notified via email.'
                  : 'Your ticket is saved and visible in your tracker below.'}
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#616161] mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border border-[#A5D6A7] rounded-lg px-3 py-2 bg-white text-sm"
              >
                <option>Offer / Sync Issue</option>
                <option>Payment / Subscription</option>
                <option>Farmer Contact Issue</option>
                <option>Data Discrepancy</option>
                <option>Bug / Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#616161] mb-1">Severity</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="w-full border border-[#A5D6A7] rounded-lg px-3 py-2 bg-white text-sm"
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
                <option>Critical</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#616161] mb-1">Subject</label>
            <input
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Brief summary of the issue"
              className="w-full border border-[#A5D6A7] rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#616161] mb-1">Description</label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain what happened, which crop lot or offer ID was involved, and any error messages shown."
              className="w-full border border-[#A5D6A7] rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 bg-[#1B5E20] text-white px-5 py-2.5 rounded-lg font-bold text-sm hover:bg-[#2E7D32] disabled:opacity-50"
          >
            <Send size={16} />
            {submitting ? 'Sending Report...' : 'Submit Problem Report'}
          </button>
        </form>
      </div>

      {/* Buyer Report Tracker */}
      <div className="bg-white rounded-2xl border border-[#C8E6C9] shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-[#1B5E20]">My Submitted Reports ({myTickets.length})</h3>
          <button
            type="button"
            onClick={loadMyTickets}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2E7D32] hover:underline"
          >
            <RefreshCw size={14} className={loadingTickets ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>

        {myTickets.length === 0 ? (
          <p className="text-sm text-[#757575]">You haven't submitted any reports yet.</p>
        ) : (
          <div className="space-y-3">
            {myTickets.map((t) => (
              <div key={t.id} className="border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-slate-500">{t.id}</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-[#E8F5E9] text-[#1B5E20] font-semibold">
                      {t.category}
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${statusBadge(t.status)}`}>
                      {t.status}
                    </span>
                  </div>
                  <div className="font-bold text-sm text-[#1B5E20]">{t.subject}</div>
                  <p className="text-xs text-slate-600 whitespace-pre-wrap">{t.description}</p>
                </div>
                <div className="text-[11px] text-slate-400 whitespace-nowrap">
                  {new Date(Number(t.createdAt)).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
