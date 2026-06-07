import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import OperatorHub from './pages/OperatorHub';
import SupervisorHub from './pages/SupervisorHub';
import AdminHub from './pages/AdminHub';
import { ShieldCheck } from 'lucide-react';

function DashboardShell() {
  const { user, switchRole } = useAuth();

  return (
      <div className="min-h-screen bg-slate-950 font-sans text-slate-100 flex flex-col">
        {/* Unified System Navigation Header with Glassmorphism */}
        <header className="bg-slate-900/60 backdrop-blur-xl border-b border-slate-800/80 px-6 py-4 flex justify-between items-center sticky top-0 z-50 shadow-[0_2px_30px_rgba(0,0,0,0.4)]">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 rounded-xl border border-emerald-500/20 text-emerald-400 relative">
              <ShieldCheck className="animate-pulse relative z-10" size={20} />
              <div className="absolute inset-0 bg-emerald-500/20 blur-md rounded-xl opacity-30"></div>
            </div>
            <div>
              <h1 className="text-md font-bold text-white tracking-tight">EWS Monitoring Console</h1>
              <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">SESAME Academic Project</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Live Role Switcher for Presentation Mode */}
            <div className="flex items-center gap-2 bg-slate-950/80 border border-slate-850 rounded-xl px-3 py-2 shadow-inner transition-all hover:border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-455 tracking-wider">Simulation Profile:</span>
              <select
                  value={user.role}
                  onChange={(e) => switchRole(e.target.value)}
                  className="bg-transparent text-xs font-semibold text-emerald-400 focus:outline-none cursor-pointer pr-1"
              >
                <option value="OPERATOR">OPERATOR PROFILE</option>
                <option value="SUPERVISOR">SUPERVISOR PROFILE</option>
                <option value="ADMIN">ADMIN PROFILE</option>
              </select>
            </div>

            <div className="text-right hidden sm:block">
              <p className="text-xs font-semibold text-slate-200">{user.username}</p>
              <p className="text-[9px] uppercase tracking-wider font-extrabold text-slate-400">{user.role}</p>
            </div>
          </div>
        </header>

        {/* Core Workspace Router Conditional Layer */}
        <main className="flex-1 p-6 max-w-7xl w-full mx-auto space-y-6">
          {user.role === 'OPERATOR' ? (
              <OperatorHub />
          ) : user.role === 'SUPERVISOR' ? (
              <SupervisorHub />
          ) : (
              <AdminHub />
          )}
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