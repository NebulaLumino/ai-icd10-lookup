"use client";
import { useState } from "react";

export default function ICD10LookupPage() {
  const [form, setForm] = useState({
    diagnosis: "", procedure: "", patientType: "New Patient", encounterType: "Office Visit", additionalInfo: "",
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.diagnosis.trim()) return;
    setLoading(true); setError(""); setResult("");
    try {
      const res = await fetch("/api/generate", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setResult(data.result);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-5xl mx-auto px-4 py-10">
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-amber-600 flex items-center justify-center text-xl">🏷️</div>
            <h1 className="text-3xl font-bold text-white">AI ICD-10 & Billing Helper</h1>
          </div>
          <p className="text-gray-400 text-sm">
            Look up ICD-10 diagnosis codes, CPT procedure codes, and E&M level recommendations with billing tips.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-amber-300 uppercase tracking-wider mb-1.5">Patient Type</label>
                <select name="patientType" value={form.patientType} onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500">
                  {["New Patient", "Established Patient"].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-amber-300 uppercase tracking-wider mb-1.5">Encounter Type</label>
                <select name="encounterType" value={form.encounterType} onChange={handleChange} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500">
                  {["Office Visit", "Inpatient Admission", "Emergency", "Telehealth", "Nursing Facility", "Home Visit"].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-amber-300 uppercase tracking-wider mb-1.5">Diagnosis / Clinical Description *</label>
              <textarea name="diagnosis" value={form.diagnosis} onChange={handleChange} placeholder="e.g., Type 2 diabetes with diabetic nephropathy, uncontrolled; Essential hypertension, stage 2..." rows={3} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-amber-300 uppercase tracking-wider mb-1.5">Procedure Performed (if any)</label>
              <textarea name="procedure" value={form.procedure} onChange={handleChange} placeholder="e.g., Colonoscopy with polypectomy, Echocardiogram, CT abdomen with contrast..." rows={3} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-amber-300 uppercase tracking-wider mb-1.5">Additional Clinical Information</label>
              <textarea name="additionalInfo" value={form.additionalInfo} onChange={handleChange} placeholder="Comorbidities, complexity, treatments already tried..." rows={2} className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none" />
            </div>

            <button type="submit" disabled={loading || !form.diagnosis.trim()} className="w-full bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 shadow-lg shadow-amber-900/40 text-sm">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Looking Up Codes...
                </span>
              ) : "Generate Coding Report"}
            </button>
            {error && <div className="bg-red-900/30 border border-red-700 rounded-xl px-4 py-3 text-red-300 text-sm">{error}</div>}
          </form>

          <div>
            {result ? (
              <div className="bg-gray-900 border border-amber-700/50 rounded-2xl overflow-hidden shadow-xl shadow-amber-900/10">
                <div className="bg-amber-900/40 px-5 py-3 border-b border-amber-700/30 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-amber-400"></div>
                  <span className="text-amber-200 text-xs font-semibold uppercase tracking-wider">Coding Report</span>
                </div>
                <div className="p-5 text-sm text-gray-200 whitespace-pre-wrap leading-relaxed font-mono overflow-y-auto max-h-[600px]">
                  {result}
                </div>
              </div>
            ) : (
              <div className="bg-gray-900/60 border-2 border-dashed border-gray-700 rounded-2xl h-96 flex flex-col items-center justify-center gap-3 text-gray-500">
                <div className="text-4xl">🏷️</div>
                <p className="text-sm">Your coding report will appear here</p>
                <p className="text-xs">Enter a diagnosis to look up codes</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
