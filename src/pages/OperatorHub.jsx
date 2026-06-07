import { useState } from 'react';
import axios from 'axios';
import { UploadCloud, AlertTriangle, CheckCircle2, FileText, RefreshCw, Sparkles } from 'lucide-react';

export default function OperatorHub() {
    // Ingestion form state
    const [studentId, setStudentId] = useState('');
    const [absences, setAbsences] = useState('');
    const [gradeTrend, setGradeTrend] = useState('');

    // System execution and feedback state
    const [loading, setLoading] = useState(false);
    const [successData, setSuccessData] = useState(null);
    const [failureError, setFailureError] = useState(null);

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setSuccessData(null);
        setFailureError(null);

        const payload = {
            student_id: studentId,
            absences: absences,
            grade_trend: gradeTrend
        };

        try {
            const response = await axios.post('http://127.0.0.1:8000/api/intake/upload/', payload);
            setSuccessData(response.data);
            setStudentId('');
            setAbsences('');
            setGradeTrend('');
        } catch (error) {
            if (error.response && error.response.data) {
                setFailureError(error.response.data.error);
            } else {
                setFailureError("System connection timeout or network routing interruption.");
            }
        } finally {
            setLoading(false);
        }
    };

    // Quick fill helper to easily demonstrate the Failure Injection to the jury
    const triggerFailureInjectionSimulation = () => {
        setStudentId('STD_99');
        setAbsences('XYZ_INVALID');
        setGradeTrend('-3.5');
        setSuccessData(null);
        setFailureError(null);
    };

    return (
        <div className="space-y-6">
            {/* Context Heading */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-extrabold text-white tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                        Data Intake & Ingestion Desk
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                        Role Workspace: <span className="text-emerald-400 font-semibold">Operator</span> — Authorized to ingest weekly student records.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Form Intake Section */}
                <div className="lg:col-span-2 bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 shadow-xl space-y-6">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 pb-4 border-b border-slate-800/60">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                            <FileText size={18} className="text-emerald-400" />
                            Weekly Record Entry
                        </h3>
                        <button
                            type="button"
                            onClick={triggerFailureInjectionSimulation}
                            className="text-xs bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 font-semibold px-3.5 py-2 rounded-xl border border-amber-500/20 transition-all cursor-pointer active:scale-95"
                        >
                            ⚡ Inject Scenario 1 Malformed Data
                        </button>
                    </div>

                    <form onSubmit={handleFormSubmit} className="space-y-5">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="space-y-1.5">
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                    Student ID
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={studentId}
                                    onChange={(e) => setStudentId(e.target.value)}
                                    placeholder="e.g., STD_01"
                                    className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 text-sm font-mono transition-all"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                    Absences Count
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={absences}
                                    onChange={(e) => setAbsences(e.target.value)}
                                    placeholder="e.g., 7"
                                    className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 text-sm transition-all"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                    Grade Trend (Delta)
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={gradeTrend}
                                    onChange={(e) => setGradeTrend(e.target.value)}
                                    placeholder="e.g., -4.0"
                                    className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 text-sm transition-all"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 transition-all font-semibold py-3 rounded-xl text-sm flex items-center justify-center gap-2 mt-2 shadow-[0_4px_20px_rgba(16,185,129,0.15)] cursor-pointer active:scale-[0.99]"
                        >
                            {loading ? (
                                <RefreshCw size={16} className="animate-spin" />
                            ) : (
                                <UploadCloud size={16} />
                            )}
                            Ingest & Evaluate Case Record
                        </button>
                    </form>
                </div>

                {/* Live Output & Evidence Terminal Panel */}
                <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200 mb-4 flex items-center gap-2">
                            <Sparkles size={16} className="text-emerald-400" />
                            Ingestion Status Telemetry
                        </h3>
                        <div className="bg-slate-950/90 rounded-xl p-4 font-mono text-xs border border-slate-800/80 min-h-[220px] flex flex-col justify-center items-center relative overflow-hidden">
                            {/* Inner terminal glow */}
                            <div className="absolute inset-0 bg-radial from-emerald-500/5 to-transparent pointer-events-none"></div>

                            {!successData && !failureError && (
                                <div className="text-center space-y-2 relative z-10">
                                    <div className="w-2 h-2 bg-slate-600 rounded-full animate-ping mx-auto mb-2"></div>
                                    <p className="text-slate-500 italic">Awaiting data ingestion sync...</p>
                                </div>
                            )}

                            {/* Happy Path Display Layout */}
                            {successData && (
                                <div className="w-full text-left space-y-3 relative z-10">
                                    <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs border-b border-emerald-500/10 pb-2">
                                        <CheckCircle2 size={14} />
                                        <span>INGESTION STATUS: SUCCESS</span>
                                    </div>
                                    <div className="space-y-1.5 text-slate-300">
                                        <p>• Student: <span className="text-white font-semibold">{successData.student_details?.full_name || successData.student}</span></p>
                                        <p>• Absences: <span className="text-white font-semibold">{successData.absences_count}</span></p>
                                        <p>• Grade Delta: <span className="text-white font-semibold">{successData.grade_trend}</span></p>
                                        <div className="pt-2 border-t border-slate-900/80 flex items-center justify-between">
                                            <span>Risk Rating:</span>
                                            <span className={`px-2.5 py-0.5 rounded-full font-bold text-[9px] ${
                                                successData.risk_status === 'HIGH' ? 'bg-red-500/10 text-red-400 border border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.1)]' :
                                                successData.risk_status === 'MEDIUM' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                                                'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                            }`}>
                                                {successData.risk_status}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Scenario 1 Failure Injection Warning Banner */}
                            {failureError && (
                                <div className="w-full text-left bg-red-950/20 border border-red-500/20 p-4 rounded-xl space-y-2 relative z-10">
                                    <div className="flex items-center gap-2 text-red-400 font-bold text-xs border-b border-red-500/10 pb-2">
                                        <AlertTriangle size={14} />
                                        <span>TELEMETRY: VALIDATION EXCEPTION</span>
                                    </div>
                                    <p className="text-slate-300 leading-relaxed text-[11px]">
                                        {failureError}
                                    </p>
                                    <div className="text-[10px] text-red-400/80 italic pt-1">
                                        * Status Code 400 Bad Request captured safely. Core database engines remains active.
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}