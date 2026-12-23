import React, { useEffect, useState } from 'react';
import { Monitor, ShieldAlert, CheckCircle2, FileSearch, Download, ShieldCheck, Settings, KeyRound, Lock } from 'lucide-react';
import { apiClient } from '../services/api';

export const SessionsAlertsView: React.FC<{ roles: string[]; onLogoutAll: () => void }> = ({ roles, onLogoutAll }) => {
  const [sessions, setSessions] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const isAuditor = roles.includes('SECURITY_AUDITOR') && !roles.includes('SUPER_ADMIN') && !roles.includes('SECURITY_ADMIN');
  const canResolve = roles.includes('SUPER_ADMIN') || roles.includes('SECURITY_ADMIN');

  const load = async () => {
    const [s, a] = await Promise.all([apiClient.get('/sessions'), apiClient.get('/alerts')]);
    setSessions(s.data?.data || []);
    setAlerts(a.data?.data || []);
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold">Sessions & Security Alerts</h2>
          <p className="text-xs text-slate-400">Active device sessions, suspicious IP flags & incident alerting</p>
        </div>
        {!isAuditor && (
          <button onClick={onLogoutAll} className="px-3.5 py-2 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-semibold">
            Revoke All Devices & Logout
          </button>
        )}
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2"><Monitor className="w-4 h-4 text-cyan-400" /> Session Monitor</h3>
        <div className="space-y-2">
          {sessions.map((s) => (
            <div key={s.id} className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-200">{s.userEmail}</span>
                  {s.current && <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px] font-bold">CURRENT</span>}
                  {s.suspicious && <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px] font-bold">SUSPICIOUS</span>}
                  <span className={`px-1.5 py-0.5 rounded text-[10px] ${s.active ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'}`}>
                    {s.active ? 'ACTIVE' : 'REVOKED'}
                  </span>
                </div>
                <div className="text-slate-400 mt-1">{s.browser} · {s.osName} ({s.deviceType}) · IP <code className="text-slate-300">{s.ipAddress}</code> · {s.approxLocation}</div>
              </div>
              {s.active && !isAuditor && (
                <button
                  onClick={async () => { await apiClient.delete(`/sessions/${s.id}`); load(); }}
                  className="px-3 py-1.5 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 font-semibold"
                >
                  Terminate
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2"><ShieldAlert className="w-4 h-4 text-amber-400" /> Security Alerts</h3>
        <div className="space-y-2">
          {alerts.map((a) => (
            <div key={a.id} className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    a.severity === 'CRITICAL' || a.severity === 'HIGH' ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'
                  }`}>{a.severity}</span>
                  <span className="font-semibold">{a.title}</span>
                  <span className="text-slate-400 font-mono">[{a.status}]</span>
                </div>
                <p className="text-slate-400 mt-1">{a.description}</p>
              </div>
              {canResolve && a.status !== 'RESOLVED' && (
                <div className="flex gap-2">
                  <button onClick={async () => { await apiClient.patch(`/alerts/${a.id}/status`, { status: 'ACKNOWLEDGED' }); load(); }}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700">Acknowledge</button>
                  <button onClick={async () => { await apiClient.patch(`/alerts/${a.id}/status`, { status: 'RESOLVED' }); load(); }}
                    className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Resolve
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const AuditLogsView: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [actorFilter, setActorFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [integrity, setIntegrity] = useState<any>(null);

  const loadLogs = async () => {
    const res = await apiClient.get('/audit-logs', {
      params: { actor: actorFilter || undefined, severity: severityFilter || undefined },
    });
    setLogs(res.data?.data || []);
  };

  useEffect(() => { loadLogs(); }, []);

  const verifyChain = async () => {
    const res = await apiClient.get('/audit-logs/verify-integrity');
    setIntegrity(res.data?.data);
  };

  const exportCsv = async () => {
    const res = await apiClient.get('/audit-logs/export', { responseType: 'blob' });
    const url = URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'securevault-audit-logs.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold">Tamper-Evident Security Audit Log</h2>
          <p className="text-xs text-slate-400">Append-only SHA-256 hash-chained records (strictly read-only for Auditors)</p>
        </div>
        <div className="flex gap-2">
          <button onClick={verifyChain} className="px-3.5 py-2 rounded-xl bg-cyan-500 text-slate-950 text-xs font-semibold flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" /> Verify Hash Chain
          </button>
          <button onClick={exportCsv} className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold flex items-center gap-1.5">
            <Download className="w-4 h-4 text-cyan-400" /> Export CSV
          </button>
        </div>
      </div>

      {integrity && (
        <div className={`p-3 rounded-xl border text-xs ${integrity.valid ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300' : 'bg-rose-500/10 border-rose-500/40 text-rose-300'}`}>
          <strong>{integrity.valid ? 'CHAIN VALID:' : 'TAMPER DETECTED:'}</strong> {integrity.summary}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <input placeholder="Filter by actor email..." value={actorFilter} onChange={(e) => setActorFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs" />
        <select value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)}
          className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs">
          <option value="">All Severities</option>
          <option value="INFO">INFO</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="HIGH">HIGH</option>
          <option value="CRITICAL">CRITICAL</option>
        </select>
        <button onClick={loadLogs} className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold flex items-center gap-1">
          <FileSearch className="w-3.5 h-3.5" /> Filter
        </button>
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="text-slate-400 border-b border-slate-800">
            <tr>
              <th className="py-2 pr-3">#</th>
              <th className="py-2 pr-3">Actor</th>
              <th className="py-2 pr-3">Action</th>
              <th className="py-2 pr-3">Severity</th>
              <th className="py-2 pr-3">Entry Hash (Prefix)</th>
              <th className="py-2 pr-3">Details</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id} className="border-b border-slate-800/60">
                <td className="py-2 pr-3 font-mono text-slate-500">{l.id}</td>
                <td className="py-2 pr-3">{l.actorEmail}</td>
                <td className="py-2 pr-3 font-mono text-cyan-300">{l.actionType}</td>
                <td className="py-2 pr-3">{l.severity}</td>
                <td className="py-2 pr-3 font-mono text-slate-400">{String(l.entryHash).slice(0, 14)}...</td>
                <td className="py-2 pr-3 text-slate-300">{l.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const AdminGovernanceView: React.FC<{ roles: string[] }> = ({ roles }) => {
  const [users, setUsers] = useState<any[]>([]);
  const [policies, setPolicies] = useState<any[]>([]);
  const [incidents, setIncidents] = useState<any[]>([]);
  const canMutate = roles.includes('SUPER_ADMIN') || roles.includes('SECURITY_ADMIN');

  const load = async () => {
    const [u, p, i] = await Promise.all([
      apiClient.get('/admin/users'),
      apiClient.get('/admin/policies'),
      apiClient.get('/incidents'),
    ]);
    setUsers(u.data?.data || []);
    setPolicies(p.data?.data || []);
    setIncidents(i.data?.data || []);
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Security Governance, Policies & Incidents</h2>
        <p className="text-xs text-slate-400">{canMutate ? 'Manage user status, roles & platform security policies' : 'Read-only Auditor Governance View'}</p>
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2"><Settings className="w-4 h-4 text-cyan-400" /> Security Policies</h3>
        <div className="grid sm:grid-cols-2 gap-3">
          {policies.map((p) => (
            <div key={p.id} className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-xs flex justify-between items-center gap-2">
              <div>
                <div className="font-mono font-bold text-cyan-300">{p.policyKey}</div>
                <div className="text-slate-400 mt-0.5">{p.description}</div>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono px-2.5 py-1 rounded bg-slate-800">{p.policyValue}</span>
                {canMutate && (
                  <button
                    onClick={async () => {
                      const next = window.prompt(`Update ${p.policyKey}:`, p.policyValue);
                      if (next && next !== p.policyValue) {
                        await apiClient.put('/admin/policies', { policyKey: p.policyKey, policyValue: next });
                        load();
                      }
                    }}
                    className="px-2.5 py-1 rounded bg-cyan-500/20 text-cyan-300 font-semibold"
                  >Edit</button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
        <h3 className="text-sm font-semibold mb-3">User Accounts & Role Assignments</h3>
        <div className="space-y-2">
          {users.map((u) => (
            <div key={u.id} className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-xs flex flex-wrap justify-between items-center gap-2">
              <div>
                <span className="font-semibold">{u.fullName}</span> · <span className="text-slate-400">{u.email}</span>
                <div className="text-cyan-400 font-mono mt-0.5">{(u.roles || []).join(', ')} · {u.department}</div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${u.active ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>
                  {u.active ? 'ACTIVE' : 'DISABLED'}
                </span>
                {canMutate && (
                  <button
                    onClick={async () => {
                      await apiClient.patch(`/admin/users/${u.id}`, { active: !u.active, rationale: 'SOC governance review' });
                      load();
                    }}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700"
                  >{u.active ? 'Deactivate' : 'Activate'}</button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
        <h3 className="text-sm font-semibold mb-3">Security Incidents Registry</h3>
        <div className="space-y-2">
          {incidents.map((inc) => (
            <div key={inc.id} className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-xs flex justify-between">
              <div>
                <span className="font-mono text-cyan-300 mr-2">{inc.incidentCode}</span>
                <span className="font-semibold">{inc.summary}</span>
              </div>
              <span className="font-mono text-amber-300">{inc.severity} · {inc.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const AccountSecurityView: React.FC<{ user: any; onRefreshProfile: () => void }> = ({ user, onRefreshProfile }) => {
  const [curPwd, setCurPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [mfaResult, setMfaResult] = useState<any>(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(''); setMsg('');
    try {
      await apiClient.post('/auth/change-password', { currentPassword: curPwd, newPassword: newPwd });
      setCurPwd(''); setNewPwd('');
      setMsg('Account password updated securely.');
    } catch (e: any) {
      setErr(e.response?.data?.message || 'Unable to update password.');
    }
  };

  const toggleMfa = async (enable: boolean) => {
    const res = await apiClient.post('/auth/mfa', { enabled: enable, code: '246810' });
    setMfaResult(res.data?.data);
    onRefreshProfile();
  };

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-4">
        <h3 className="text-sm font-semibold flex items-center gap-2"><KeyRound className="w-4 h-4 text-cyan-400" /> Profile & Multi-Factor Auth</h3>
        <div className="text-xs space-y-1 text-slate-300">
          <div>Name: <strong>{user?.fullName}</strong></div>
          <div>Email: <strong>{user?.email}</strong></div>
          <div>Role: <strong className="font-mono text-cyan-300">{(user?.roles || []).join(', ')}</strong></div>
          <div>MFA Status: <strong className={user?.mfaEnabled ? 'text-emerald-400' : 'text-amber-400'}>{user?.mfaEnabled ? 'ENABLED' : 'DISABLED'}</strong></div>
        </div>
        <button
          onClick={() => toggleMfa(!user?.mfaEnabled)}
          className={`px-4 py-2 rounded-xl text-xs font-semibold ${user?.mfaEnabled ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500 text-slate-950'}`}
        >
          {user?.mfaEnabled ? 'Disable MFA' : 'Enable MFA Protection'}
        </button>
        {mfaResult?.mfaEnabled && (
          <div className="p-3 rounded-xl bg-slate-950 border border-emerald-500/40 text-xs space-y-1">
            <div>Verification Code Preview: <code className="text-emerald-300">{mfaResult.totpPasscodePreview}</code></div>
            <div>Recovery Backup Code: <code className="text-cyan-300">{mfaResult.backupCode}</code></div>
          </div>
        )}
      </div>

      <form onSubmit={handlePasswordChange} className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-3">
        <h3 className="text-sm font-semibold flex items-center gap-2"><Lock className="w-4 h-4 text-cyan-400" /> Rotate Account Password</h3>
        {msg && <div className="text-xs text-emerald-300">{msg}</div>}
        {err && <div className="text-xs text-rose-300">{err}</div>}
        <input type="password" required placeholder="Current Password" value={curPwd} onChange={(e) => setCurPwd(e.target.value)}
          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs" />
        <input type="password" required minLength={10} placeholder="New Password (min 10 chars)" value={newPwd} onChange={(e) => setNewPwd(e.target.value)}
          className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs" />
        <button type="submit" className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 text-xs font-semibold">Update Password</button>
      </form>
    </div>
  );
};
