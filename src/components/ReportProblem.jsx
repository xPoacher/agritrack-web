import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Send } from 'lucide-react';
import { api } from '../api';

export default function ReportProblem({ buyerEmail, companyName }) {
  const [category, setCategory] = useState('Offer / Sync Issue');
  const [severity, setSeverity] = useState('Medium');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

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
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit report. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="bg-white rounded-2xl border border-[#C8E6C9] shadow-sm p-6 md:p-8 space-y-6">
        <div className="flex items-start gap-3">
          <AlertTriangle className="text-[#F57C00] shrink-0 mt-1" size={26} />
          <div>
            <h2 className="text-2xl font-bold text-[#1B5E20]">Report a Problem</h2>
            <p className="text-sm text-[#757575]">
              Submit an issue directly to the AgriTrack system administrator. Reports are logged in the admin console and emailed immediately.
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
                  ? 'The admin has been notified via system email.'
                  : 'Your ticket is saved in the admin console.'}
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
              rows={5}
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
    </div>
  );
}
