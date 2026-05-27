import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import OperatorHub from './pages/OperatorHub';
import SupervisorHub from './pages/SupervisorHub';
import { LogOut, ShieldCheck } from 'lucide-react';

function DashboardShell() {
  const { user, switchRole } = useAuth();
  const [view, setView] = useState('DASHBOARD');

  return (
      <div className="min-h-screen bg-slate-950 font-sans text-slate-100 flex flex-col">
        {/* Unified System Navigation Header */}
        <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex justify-between items-center shadow-md">
          <div className="flex items-center gap-3">
            <ShieldCheck className="text-emerald-400 animate-pulse" size={24} />
            <div>
              <h1 className="text-lg font-bold text-white tracking-tight">EWS Monitoring Console</h1>
              <p className="text-xs text-slate-400">SESAME Academic Validation Project [cite: 326]</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Live Role Switcher for Presentation Mode */}
            <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5">
              <span className="text-xs text-slate-400">Simulation Profile:</span>
              <select
                  value={user.role}
                  onChange={(e) => switchRole(e.target.value)}
                  className="bg-transparent text-xs font-semibold text-emerald-400 focus:outline-none cursor-pointer"
              >
                <option value="OPERATOR">OPERATOR PROFILE [cite: 450]</option>
                <option value="SUPERVISOR">SUPERVISOR PROFILE [cite: 451]</option>
              </select>
            </div>

            <div className="text-right hidden sm:block">
              <p className="text-xs font-medium text-slate-200">{user.username}</p>
              <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400">{user.role}</p>
            </div>
          </div>
        </header>

        {/* Core Workspace Router Conditional Layer */}
        <main className="flex-1 p-6 max-w-7xl w-full mx-auto">
          {user.role === 'OPERATOR' ? <OperatorHub /> : <SupervisorHub />}
        </main>
      </div>
  );
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  return (
      <AuthProvider>
        {!isAuthenticated ? (
            <Login onLoginSuccess={() => setIsAuthenticated(true)} />
        ) : (
            <DashboardShell />
        )}
      </AuthProvider>
  );
}