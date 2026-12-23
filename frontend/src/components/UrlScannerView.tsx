import React, { useEffect, useState } from 'react';
import { Globe, ShieldAlert, ShieldCheck, Search, Info } from 'lucide-react';
import { apiClient } from '../services/api';

export const UrlScannerView: React.FC = () => {
  const [urlInput, setUrlInput] = useState('http://paypa1-verify-account.tk/login');
  const [latest, setLatest] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadHistory = () => {
    apiClient.get('/url-scanner/history').then((r) => setHistory(r.data?.data || []));
  };

  useEffect(() => { loadHistory(); }, []);

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await apiClient.post('/url-scanner/scan', { url: urlInput });
      setLatest(res.data?.data);
      loadHistory();
    } catch (err: any) {
      setError(err.response?.data?.message || 'URL submission rejected.');
    } finally {
      setLoading(false);
    }
  };

  const badgeClass = (level: string) => {
    if (level === 'CRITICAL_RISK' || level === 'HIGH_RISK') return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
    if (level === 'MEDIUM_RISK') return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
    if (level === 'LOW_RISK') return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
    return 'bg-slate-700 text-slate-300 border-slate-600';
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold">SSRF-Hardened Phishing & URL Threat Scanner</h2>
        <p className="text-xs text-slate-400">
          Analyzes URL syntax, Punycode IDN, lookalike domains, IP literals, shorteners & DNS without fetching untrusted targets.
        </p>
      </div>

      <form onSubmit={handleScan} className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-wrap gap-3">
        <input
          type="text"
          required
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="https://example.com/login or test http://169.254.169.254/..."
          className="flex-1 min-w-[260px] px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono"
        />
        <button type="submit" disabled={loading} className="px-5 py-2.5 rounded-xl bg-cyan-500 text-slate-950 text-xs font-semibold flex items-center gap-2">
          <Search className="w-4 h-4" /> {loading ? 'Analyzing...' : 'Analyze URL'}
        </button>
      </form>

      <div className="flex flex-wrap gap-2 text-[11px]">
        <span className="text-slate-400">Quick test payloads:</span>
        {[
          'https://github.com/spring-projects',
          'http://paypa1-security-check.tk/login',
          'http://xn--pple-43d.com/signin',
          'http://169.254.169.254/latest/meta-data/',
        ].map((sample) => (
          <button key={sample} type="button" onClick={() => setUrlInput(sample)} className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 font-mono text-cyan-300">
            {sample}
          </button>
        ))}
      </div>

      {error && <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/40 text-rose-300 text-xs">{error}</div>}

      {latest && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {latest.ssrfBlocked || latest.riskScore >= 50 ? <ShieldAlert className="w-5 h-5 text-rose-400" /> : <ShieldCheck className="w-5 h-5 text-emerald-400" />}
              <span className="font-mono text-sm font-bold break-all">{latest.submittedUrl}</span>
            </div>
            <span className={`text-xs font-bold px-3 py-1 rounded-lg border ${badgeClass(latest.riskLevel)}`}>
              {latest.riskLevel} · {latest.riskScore}/100
            </span>
          </div>

          <div className="grid sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">Domain: <strong className="font-mono">{latest.normalizedDomain || 'N/A'}</strong></div>
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">SSRF Guard: <strong>{latest.ssrfBlocked ? 'BLOCKED' : 'PASSED'}</strong></div>
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">Engine: <strong>{latest.domainReputation}</strong></div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-300">Threat Indicators</div>
            {latest.indicators?.length === 0 ? (
              <p className="text-xs text-slate-400">No threat indicators flagged.</p>
            ) : (
              latest.indicators.map((ind: any, idx: number) => (
                <div key={idx} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-xs flex justify-between items-center">
                  <div>
                    <span className="font-mono font-bold text-cyan-300 mr-2">{ind.code}</span>
                    <span className="text-slate-300">{ind.description}</span>
                  </div>
                  <span className="font-mono text-rose-300">+{ind.weight}</span>
                </div>
              ))
            )}
          </div>

          <div className="p-3 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-xs text-cyan-200 flex items-center gap-2">
            <Info className="w-4 h-4 shrink-0" />
            <span>{latest.safetyDisclaimer}</span>
          </div>
        </div>
      )}

      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2"><Globe className="w-4 h-4 text-cyan-400" /> Recent URL Scan History</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2 pr-3">Submitted URL</th>
                <th className="py-2 pr-3">Risk Level</th>
                <th className="py-2 pr-3">Score</th>
                <th className="py-2 pr-3">SSRF Guard</th>
              </tr>
            </thead>
            <tbody>
              {history.map((h) => (
                <tr key={h.requestId} className="border-b border-slate-800/60">
                  <td className="py-2.5 pr-3 font-mono max-w-md truncate">{h.submittedUrl}</td>
                  <td className="py-2.5 pr-3">
                    <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${badgeClass(h.riskLevel)}`}>{h.riskLevel}</span>
                  </td>
                  <td className="py-2.5 pr-3 font-mono">{h.riskScore}</td>
                  <td className="py-2.5 pr-3">{h.ssrfBlocked ? 'Blocked' : 'Passed'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
