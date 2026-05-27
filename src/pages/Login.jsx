import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Shield, GraduationCap, Users } from 'lucide-react';

export default function Login({ onLoginSuccess }) {
    const { user, switchRole } = useAuth();
    const [selectedRole, setSelectedRole] = useState(user.role);

    const handleLogin = (e) => {
        e.preventDefault();
        switchRole(selectedRole);
        onLoginSuccess();
    };

    return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center px-4 font-sans text-slate-100">
            <div className="max-w-md w-full bg-slate-800 rounded-xl shadow-2xl border border-slate-700 p-8">
                <div className="flex flex-col items-center mb-8">
                    <div className="bg-emerald-500/10 p-3 rounded-full text-emerald-400 mb-3">
                        <Shield size={40} />
                    </div>
                    <h2 className="text-2xl font-bold text-white tracking-tight text-center">
                        SESAME Early Warning Platform
                    </h2>
                    <p className="text-slate-400 text-sm mt-1 text-center">
                        Tunisian Hope and Future for Children & Youth [cite: 321]
                    </p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                            Select Authentication Profile (Syllabus Roles) [cite: 449]
                        </label>
                        <div className="relative">
                            <select
                                value={selectedRole}
                                onChange={(e) => setSelectedRole(e.target.value)}
                                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 appearance-none cursor-pointer"
                            >
                                <option value="OPERATOR">Data Intake Operator [cite: 450]</option>
                                <option value="SUPERVISOR">Academic Supervisor / Counselor [cite: 451]</option>
                            </select>
                        </div>
                    </div>

                    <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700/50 text-xs text-slate-400 space-y-2">
                        <div className="flex items-center gap-2">
                            <Users size={14} className="text-emerald-400" />
                            <span><strong>OPERATOR:</strong> Allowed to ingest records and parse text datasets[cite: 450].</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <GraduationCap size={14} className="text-emerald-400" />
                            <span><strong>SUPERVISOR:</strong> Access to risk registers and intervention triggers[cite: 451].</span>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-emerald-600 hover:bg-emerald-500 transition-colors text-white font-medium py-3 rounded-lg shadow-lg flex items-center justify-center gap-2"
                    >
                        Access Dashboard Environment
                    </button>
                </form>
            </div>
        </div>
    );
}