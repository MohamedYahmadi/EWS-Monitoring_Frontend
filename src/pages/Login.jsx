import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Shield, GraduationCap, Users, KeyRound } from 'lucide-react';

export default function Login({ onLoginSuccess }) {
    const { user, switchRole } = useAuth();
    const [selectedRole, setSelectedRole] = useState(user.role);

    const handleLogin = (e) => {
        e.preventDefault();
        switchRole(selectedRole);
        onLoginSuccess();
    };

    return (
        <div className="min-h-screen bg-radial from-slate-900 via-slate-950 to-black flex items-center justify-center px-4 font-sans text-slate-100 relative overflow-hidden">
            {/* Ambient Background Glows */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

            <div className="max-w-md w-full bg-slate-900/60 backdrop-blur-xl rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.6)] border border-slate-800/80 p-8 relative z-10 transition-all duration-500 hover:border-slate-700/60">
                <div className="flex flex-col items-center mb-8">
                    {/* Glowing Logo Badge */}
                    <div className="bg-gradient-to-br from-emerald-500/20 to-teal-500/5 p-4 rounded-2xl text-emerald-400 mb-4 border border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.1)] relative">
                        <Shield size={36} className="relative z-10" />
                        <div className="absolute inset-0 bg-emerald-500/20 blur-md rounded-2xl opacity-50"></div>
                    </div>
                    <h2 className="text-2xl font-extrabold text-white tracking-tight text-center bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
                        EWS Monitoring Console
                    </h2>
                    <p className="text-slate-400 text-xs mt-2 text-center tracking-wide font-medium">
                        Tunisian Hope and Future for Children & Youth
                    </p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    <div className="space-y-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                            Authentication Profile
                        </label>
                        <div className="relative group">
                            <select
                                value={selectedRole}
                                onChange={(e) => setSelectedRole(e.target.value)}
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3.5 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all cursor-pointer appearance-none"
                            >
                                <option value="OPERATOR">Data Intake Operator</option>
                                <option value="SUPERVISOR">Academic Supervisor / Counselor</option>
                                <option value="ADMIN">System Administrator / Policy Manager</option>
                            </select>
                            <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-500">
                                <KeyRound size={16} />
                            </div>
                        </div>
                    </div>

                    {/* Role Description Matrix Cards */}
                    <div className="bg-slate-950/80 rounded-xl p-4 border border-slate-800/80 text-xs text-slate-400 space-y-3">
                        <div className="flex items-start gap-3">
                            <div className="p-1 bg-emerald-500/10 rounded-lg text-emerald-400 mt-0.5">
                                <Users size={14} />
                            </div>
                            <div>
                                <span className="font-semibold text-slate-300 block">Operator Privilege</span>
                                Ingests weekly case metrics and runs data validation schema checks.
                            </div>
                        </div>
                        <div className="h-[1px] bg-slate-900"></div>
                        <div className="flex items-start gap-3">
                            <div className="p-1 bg-indigo-500/10 rounded-lg text-indigo-400 mt-0.5">
                                <GraduationCap size={14} />
                            </div>
                            <div>
                                <span className="font-semibold text-slate-300 block">Supervisor Privilege</span>
                                Triggers parental counselor intervention workflows and tracks timelines.
                            </div>
                        </div>
                        <div className="h-[1px] bg-slate-900"></div>
                        <div className="flex items-start gap-3">
                            <div className="p-1 bg-purple-500/10 rounded-lg text-purple-400 mt-0.5">
                                <Shield size={14} />
                            </div>
                            <div>
                                <span className="font-semibold text-slate-300 block">Admin Privilege</span>
                                Configures global threshold algorithms and monitors outcome statistics.
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:scale-[0.98] transition-all text-white font-semibold py-3.5 rounded-xl shadow-[0_4px_20px_rgba(16,185,129,0.2)] flex items-center justify-center gap-2 text-sm cursor-pointer"
                    >
                        Access Dashboard Environment
                    </button>
                </form>
            </div>
        </div>
    );
}