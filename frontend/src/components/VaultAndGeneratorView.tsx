import React, { useEffect, useState } from 'react';
import { Lock, Unlock, Key, Plus, Trash2, Eye, EyeOff, RefreshCw, Download, FileText, AlertTriangle } from 'lucide-react';
import { apiClient } from '../services/api';

export const VaultAndGeneratorView: React.FC = () => {
  const [status, setStatus] = useState<any>(null);
  const [masterPwd, setMasterPwd] = useState('VaultMaster@2026');
  const [credentials, setCredentials] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [revealedIds, setRevealedIds] = useState<Record<number, boolean>>({});
  const [subTab, setSubTab] = useState<'credentials' | 'notes' | 'generator'>('credentials');

  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newUser, setNewUser] = useState('');
  const [newPass, setNewPass] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [genLength, setGenLength] = useState(20);
  const [generated, setGenerated] = useState<any>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadStatusAndData = async () => {
    setError('');
    try {
      const s = (await apiClient.get('/vault/status')).data?.data;
      setStatus(s);
      if (s?.unlocked) {
        const [c, n] = await Promise.all([
          apiClient.get('/vault/credentials', { params: { q: search || undefined } }),
          apiClient.get('/vault/notes'),
        ]);
        setCredentials(c.data?.data || []);
        setNotes(n.data?.data || []);
      } else {
        setCredentials([]);
        setNotes([]);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Unable to load vault status.');
    }
  };

  useEffect(() => {
    loadStatusAndData();
  }, []);

  const handleInitOrUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      if (!status?.initialized) {
        await apiClient.post('/vault/init', { masterPassword: masterPwd, autoLockSeconds: 600 });
        setNotice('Vault initialized with PBKDF2-HMAC-SHA256 + AES-256-GCM.');
      } else {
        await apiClient.post('/vault/unlock', { masterPassword: masterPwd });
        setNotice('Vault unlocked in memory.');
      }
      await loadStatusAndData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Vault authentication failed.');
    }
  };

  const handleLock = async () => {
    await apiClient.post('/vault/lock');
    setNotice('Vault locked and derived key wiped from memory.');
    await loadStatusAndData();
  };

  const handleSaveCredential = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiClient.post('/vault/credentials', {
        title: newTitle, websiteUrl: newUrl, username: newUser, password: newPass,
      });
      setNewTitle(''); setNewUrl(''); setNewUser(''); setNewPass('');
      setNotice('Credential encrypted with unique AES-256-GCM IV.');
      await loadStatusAndData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Unable to save credential.');
    }
  };

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/vault/notes', { title: noteTitle, category: 'SECRET_NOTE', content: noteContent });
      setNoteTitle(''); setNoteContent('');
      await loadStatusAndData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Unable to save secure note.');
    }
  };

  const handleGenerate = async () => {
    const res = await apiClient.post('/vault/generate-password', {
      length: genLength, upper: true, lower: true, digits: true, symbols: true,
    });
    setGenerated(res.data?.data);
  };

  const handleExport = async () => {
    const passphrase = window.prompt('Enter an export encryption passphrase (min 8 characters):', 'ExportSafe#2026');
    if (!passphrase) return;
    try {
      const res = await apiClient.post('/vault/export', { exportPassword: passphrase });
      const blob = new Blob([JSON.stringify(res.data?.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'securevault-encrypted-export.json';
      a.click();
      URL.revokeObjectURL(url);
      setNotice('Encrypted AES-256-GCM vault backup exported.');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Export failed.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">AES-256-GCM Password Vault & Generator</h2>
          <p className="text-xs text-slate-400">
            Zero-plaintext encryption ({status?.kdfAlgorithm || 'PBKDF2WithHmacSHA256'} · {status?.kdfIterations || 310000} rounds)
          </p>
        </div>
        <div className="flex gap-2">
          {status?.unlocked && (
            <>
              <button onClick={handleExport} className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold flex items-center gap-1.5">
                <Download className="w-3.5 h-3.5 text-cyan-400" /> Export Encrypted Bundle
              </button>
              <button onClick={handleLock} className="px-3 py-1.5 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-semibold flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" /> Lock Vault ({status?.unlockRemainingSeconds}s)
              </button>
            </>
          )}
        </div>
      </div>

      {error && <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/40 text-rose-300 text-xs">{error}</div>}
      {notice && <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-emerald-300 text-xs">{notice}</div>}

      <div className="flex gap-2 border-b border-slate-800 pb-2">
        {[
          { id: 'credentials', label: `Vault Credentials (${status?.totalCredentials ?? 0})` },
          { id: 'notes', label: `Secure Notes (${status?.totalNotes ?? 0})` },
          { id: 'generator', label: 'Password Generator' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id as any)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${subTab === t.id ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'generator' ? (
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-4 max-w-xl">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold">Cryptographic Password Generator</span>
            <span className="text-xs font-mono text-cyan-400">Length: {genLength}</span>
          </div>
          <input type="range" min={12} max={48} value={genLength} onChange={(e) => setGenLength(Number(e.target.value))} className="w-full" />
          <button onClick={handleGenerate} className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 text-xs font-semibold flex items-center gap-2">
            <RefreshCw className="w-3.5 h-3.5" /> Generate Strong Password
          </button>
          {generated && (
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="font-mono text-sm break-all text-emerald-300">{generated.password}</div>
              <div className="text-xs text-slate-400 flex gap-4">
                <span>Score: <strong>{generated.strengthScore}/100 ({generated.strengthLabel})</strong></span>
                <span>Entropy: <strong>{generated.entropyBits} bits</strong></span>
              </div>
              <button onClick={() => { setNewPass(generated.password); setSubTab('credentials'); }} className="text-xs text-cyan-400 underline">
                Use inside New Credential form
              </button>
            </div>
          )}
        </div>
      ) : !status?.unlocked ? (
        <form onSubmit={handleInitOrUnlock} className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 max-w-md space-y-4">
          <div className="flex items-center gap-2 text-cyan-400 font-semibold text-sm">
            <Key className="w-4 h-4" />
            {status?.initialized ? 'Unlock Encrypted Vault' : 'Initialize Master Password'}
          </div>
          <p className="text-xs text-slate-400">
            Master passwords are never stored. Demo user master password: <code className="text-cyan-300">VaultMaster@2026</code>
          </p>
          <input
            type="password"
            required
            value={masterPwd}
            onChange={(e) => setMasterPwd(e.target.value)}
            placeholder="Vault Master Password"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm"
          />
          <button type="submit" className="w-full py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2">
            <Unlock className="w-4 h-4" /> {status?.initialized ? 'Unlock Vault' : 'Create Vault'}
          </button>
        </form>
      ) : subTab === 'credentials' ? (
        <div className="space-y-4">
          <div className="grid sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">Stored: <strong>{status.totalCredentials}</strong></div>
            <div className="p-3 rounded-xl bg-slate-900/80 border border-amber-500/30 text-amber-300">Reused Passwords: <strong>{status.reusedPasswordCount}</strong></div>
            <div className="p-3 rounded-xl bg-slate-900/80 border border-rose-500/30 text-rose-300">Weak Passwords: <strong>{status.weakPasswordCount}</strong></div>
            <div className="p-3 rounded-xl bg-slate-900/80 border border-orange-500/30 text-orange-300">Expiring (&lt;14d): <strong>{status.expiringSoonCount}</strong></div>
          </div>

          <form onSubmit={handleSaveCredential} className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 grid sm:grid-cols-5 gap-2">
            <input required placeholder="Title (e.g. GitLab)" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs" />
            <input placeholder="https://..." value={newUrl} onChange={(e) => setNewUrl(e.target.value)} className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs" />
            <input required placeholder="Username / Email" value={newUser} onChange={(e) => setNewUser(e.target.value)} className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs" />
            <input required type="password" placeholder="Secret Password" value={newPass} onChange={(e) => setNewPass(e.target.value)} className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs" />
            <button type="submit" className="px-3 py-2 rounded-lg bg-cyan-500 text-slate-950 text-xs font-semibold flex items-center justify-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Encrypt & Save
            </button>
          </form>

          <div className="flex gap-2">
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Filter vault titles or URLs..." className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs" />
            <button onClick={loadStatusAndData} className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold">Search</button>
          </div>

          <div className="space-y-2">
            {credentials.map((c) => (
              <div key={c.id} className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">{c.title}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
                      c.strengthLabel === 'STRONG' ? 'bg-emerald-500/15 text-emerald-300'
                      : c.strengthLabel === 'MODERATE' ? 'bg-amber-500/15 text-amber-300'
                      : 'bg-rose-500/15 text-rose-300'
                    }`}>{c.strengthLabel} ({c.strengthScore})</span>
                    {c.reused && <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> Reused</span>}
                    {c.expiringSoon && <span className="text-[10px] px-2 py-0.5 rounded bg-orange-500/20 text-orange-300">Expiring Soon</span>}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">{c.websiteUrl || 'No URL'} · User: <span className="text-slate-200">{c.username}</span></div>
                  <div className="text-xs font-mono text-cyan-300 mt-1">
                    {revealedIds[c.id] ? c.password : '••••••••••••••••••••'}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setRevealedIds((p) => ({ ...p, [c.id]: !p[c.id] }))}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                    title="Toggle Reveal"
                  >
                    {revealedIds[c.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={async () => { await apiClient.delete(`/vault/credentials/${c.id}`); loadStatusAndData(); }}
                    className="p-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300"
                    title="Delete Credential"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <form onSubmit={handleSaveNote} className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3 max-w-xl">
            <input required placeholder="Secure Note Title" value={noteTitle} onChange={(e) => setNoteTitle(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs" />
            <textarea required rows={3} placeholder="Encrypted note content..." value={noteContent} onChange={(e) => setNoteContent(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs" />
            <button type="submit" className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 text-xs font-semibold flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" /> Save AES-256-GCM Note
            </button>
          </form>
          <div className="grid sm:grid-cols-2 gap-3">
            {notes.map((n) => (
              <div key={n.id} className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
                <div className="flex justify-between items-start">
                  <div className="font-semibold text-sm">{n.title}</div>
                  <button onClick={async () => { await apiClient.delete(`/vault/notes/${n.id}`); loadStatusAndData(); }} className="text-rose-400">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-slate-300 mt-2 font-mono whitespace-pre-wrap">{n.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
