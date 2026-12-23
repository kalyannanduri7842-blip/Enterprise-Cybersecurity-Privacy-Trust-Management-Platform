import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Users, Activity, ShieldAlert, Globe, Lock, AlertTriangle } from 'lucide-react';
import { apiClient } from '../services/api';

const PIE_COLORS = ['#10b981', '#f59e0b', '#ef4444'];

export const AnalyticsOverviewView: React.FC<{ role: string }> = ({ role }) => {
  const [data, setData] = useState<any>(null);
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    apiClient.get('/analytics/dashboard').then((r) => setData(r.data?.data));
    apiClient.get('/notifications').then((r) => setNotifications(r.data?.data || []));
  }, []);

  const k = data?.kpis || {};
  const cards = [
    { label: 'Total Users', value: k.totalUsers ?? 0, icon: Users, color: 'text-cyan-400' },
    { label: 'Active Sessions', value: k.activeSessions ?? 0, icon: Activity, color: 'text-emerald-400' },
    { label: 'Failed Logins', value: k.failedLogins ?? 0, icon: AlertTriangle, color: 'text-amber-400' },
    { label: 'Suspicious URLs', value: k.suspiciousUrlsDetected ?? 0, icon: Globe, color: 'text-orange-400' },
    { label: 'Open Alerts', value: k.openAlerts ?? 0, icon: ShieldAlert, color: 'text-rose-400' },
    { label: 'Encrypted Secrets', value: k.vaultCredentialsCount ?? 0, icon: Lock, color: 'text-indigo-400' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold">Security Operations Overview</h2>
          <p className="text-xs text-slate-400">Live telemetry for role <span className="text-cyan-400 font-mono">{role}</span></p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
              <div className="flex items-center justify-between text-slate-400 text-xs mb-2">
                <span>{c.label}</span>
                <Icon className={`w-4 h-4 ${c.color}`} />
              </div>
              <div className="text-2xl font-bold">{c.value}</div>
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-xl p-4">
          <h3 className="text-sm font-semibold mb-3">Authentication & Failed Login Trends</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.loginTrends || []}>
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8 }} />
                <Bar dataKey="success" name="Successful Logins" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                <Bar dataKey="failed" name="Failed Attempts" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
          <h3 className="text-sm font-semibold mb-3">Vault Password Strength Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data?.passwordStrengthDistribution || []} dataKey="count" nameKey="tier" innerRadius={48} outerRadius={78} paddingAngle={3}>
                  {(data?.passwordStrengthDistribution || []).map((_: any, i: number) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
          <h3 className="text-sm font-semibold mb-3">Incidents by Security Category</h3>
          <div className="space-y-2">
            {(data?.incidentsByCategory || []).map((row: any) => (
              <div key={row.category} className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-slate-950/70 border border-slate-800">
                <span>{row.category}</span>
                <span className="font-mono font-bold text-cyan-400">{row.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4">
          <h3 className="text-sm font-semibold mb-3">Personal Security Notifications</h3>
          {notifications.length === 0 ? (
            <p className="text-xs text-slate-500">No personal security alerts queued for this account.</p>
          ) : (
            <div className="space-y-2 max-h-48 overflow-auto">
              {notifications.map((n) => (
                <div key={n.id} className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800 text-xs">
                  <div className="flex justify-between font-semibold">
                    <span>{n.title}</span>
                    <span className="text-amber-400">{n.severity}</span>
                  </div>
                  <p className="text-slate-400 mt-0.5">{n.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
