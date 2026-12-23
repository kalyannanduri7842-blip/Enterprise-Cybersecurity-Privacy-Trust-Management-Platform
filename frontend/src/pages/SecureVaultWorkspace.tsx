import React, { useState } from 'react';
import { Shield, LayoutDashboard, KeyRound, Globe, Monitor, FileText, Settings, UserCog, LogOut, Sun, Moon } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { apiClient } from '../services/api';
import { clearSession, toggleTheme, updateUser } from '../store/authSlice';
import { AnalyticsOverviewView } from '../components/AnalyticsOverviewView';
import { VaultAndGeneratorView } from '../components/VaultAndGeneratorView';
import { UrlScannerView } from '../components/UrlScannerView';
import {
  SessionsAlertsView,
  AuditLogsView,
  AdminGovernanceView,
  AccountSecurityView,
} from '../components/SessionsAlertsAuditAdminViews';

export const SecureVaultWorkspace: React.FC = () => {
  const dispatch = useDispatch();
  const { user, refreshToken, darkTheme } = useSelector((s: any) => s.auth);
  const roles: string[] = user?.roles || [];
  const primaryRole = roles[0] || 'REGULAR_USER';

  const defaultTab = primaryRole === 'SECURITY_AUDITOR' ? 'audit' : primaryRole === 'REGULAR_USER' ? 'vault' : 'analytics';
  const [activeTab, setActiveTab] = useState<string>(defaultTab);

  const navItems = [
    { id: 'analytics', label: 'Security Analytics', icon: LayoutDashboard, allow: true },
    { id: 'vault', label: 'Password Vault', icon: KeyRound, allow: true },
    { id: 'scanner', label: 'URL Threat Scanner', icon: Globe, allow: true },
    { id: 'sessions', label: 'Sessions & Alerts', icon: Monitor, allow: true },
    { id: 'audit', label: 'Audit Logs', icon: FileText, allow: roles.some((r) => ['SUPER_ADMIN', 'SECURITY_ADMIN', 'SECURITY_AUDITOR'].includes(r)) },
    { id: 'governance', label: 'Admin Governance', icon: Settings, allow: roles.some((r) => ['SUPER_ADMIN', 'SECURITY_ADMIN', 'SECURITY_AUDITOR'].includes(r)) },
    { id: 'account', label: 'Account & MFA', icon: UserCog, allow: true },
  ].filter((item) => item.allow);

  const handleLogout = async (allDevices = false) => {
    try {
      await apiClient.post('/auth/logout', { refreshToken, allDevices });
    } catch {
      // clear local state even if already revoked
    }
    dispatch(clearSession());
  };

  const refreshProfile = async () => {
    const res = await apiClient.get('/auth/me');
    if (res.data?.data) dispatch(updateUser(res.data.data));
  };

  return (
    <div className={`min-h-screen flex ${darkTheme ? 'bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900'}`}>
      <aside className="w-64 shrink-0 bg-slate-900 text-slate-100 border-r border-slate-800 flex flex-col justify-between p-4">
        <div>
          <div className="flex items-center gap-2.5 px-2 py-2 mb-6">
            <div className="p-2 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm tracking-tight">SECUREVAULT</div>
              <div className="text-[10px] font-mono text-cyan-400">{primaryRole}</div>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition ${
                    active ? 'bg-cyan-500 text-slate-950 font-semibold' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 pt-4 border-t border-slate-800">
          <div className="px-2 text-[11px] text-slate-400 truncate">{user?.email}</div>
          <div className="flex gap-2">
            <button onClick={() => dispatch(toggleTheme())} className="flex-1 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs flex items-center justify-center gap-1.5">
              {darkTheme ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
              {darkTheme ? 'Light' : 'Dark'}
            </button>
            <button onClick={() => handleLogout(false)} className="flex-1 px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-xs flex items-center justify-center gap-1.5">
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 p-6 md:p-8 overflow-auto">
        {activeTab === 'analytics' && <AnalyticsOverviewView role={primaryRole} />}
        {activeTab === 'vault' && <VaultAndGeneratorView />}
        {activeTab === 'scanner' && <UrlScannerView />}
        {activeTab === 'sessions' && <SessionsAlertsView roles={roles} onLogoutAll={() => handleLogout(true)} />}
        {activeTab === 'audit' && <AuditLogsView />}
        {activeTab === 'governance' && <AdminGovernanceView roles={roles} />}
        {activeTab === 'account' && <AccountSecurityView user={user} onRefreshProfile={refreshProfile} />}
      </main>
    </div>
  );
};
