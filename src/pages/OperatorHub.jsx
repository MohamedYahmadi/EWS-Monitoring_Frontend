import React, { useState } from 'react';
import axios from 'axios';
import { UploadCloud, AlertOctagon, CheckCircle2, FileSpreadsheet, RefreshCw } from 'lucide-react';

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
            // Target the Django API upload path we created in Step 4
            const response = await axios.post('http://127.0.0.1:8000/api/intake/upload/', payload);
            setSuccessData(response.data);

            // Clean up inputs on structural success
            setStudentId('');
            setAbsences('');
            setGradeTrend('');
        } catch (error) {
            // If our backend failure injection triggers, catch the HTTP 400 response cleanly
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
        setAbsences('XYZ_INVALID'); // Text string injected into an integer slot
        setGradeTrend('-3.5');
    };

    return (
        <div className="space-y-6">
            {/* Context Heading */}
            <div>
                <h2 className="text-2xl font-bold text-white tracking-tight">Data Intake & Parsing Desk</h2>
                <p className="text-sm text-slate-400 mt-1">
                    Role Workspace: <strong>Operator</strong> — Authorized to update student attendance and academic metrics profiles.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Form Intake Section */}
                <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-md font-semibold text-slate-200 flex items-center gap-2">
                            <FileSpreadsheet size={18} className="text-emerald-400" />
                            Record Ingestion Registry
                        </h3>
                        <button
                            type="button"
                            onClick={triggerFailureInjectionSimulation}
                            className="text-xs bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 font-medium px-3 py-1.5 rounded-lg border border-amber-500/30 transition-colors"
                        >
                            ⚡ Inject Scenario 1 Malformed Data
                        </button>
                    </div>

                    <form onSubmit={handleFormSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                                    Student Identifier
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={studentId}
                                    onChange={(e) => setStudentId(e.target.value)}
                                    placeholder="e.g., STD_01"
                                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm font-mono"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                                    Absences Count
                                </label>
                                <input
                                    type="text" // Raw text string allowed to permit demonstration of the structural parsing failure
                                    required
                                    value={absences}
                                    onChange={(e) => setAbsences(e.target.value)}
                                    placeholder="e.g., 7"
                                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                                    Grade Trend (Delta)
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={gradeTrend}
                                    onChange={(e) => setGradeTrend(e.target.value)}
                                    placeholder="e.g., -4.0"
                                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 transition-colors font-medium py-2.5 rounded-lg text-sm flex items-center justify-center gap-2 mt-2"
                        >
                            {loading ? (
                                <RefreshCw size={16} className="animate-spin" />
                            ) : (
                                <UploadCloud size={16} />
                            )}
                            Parse and Commit to Core Domain Layer
                        </button>
                    </form>
                </div>

                {/* Live Output & Evidence Terminal Panel */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl flex flex-col justify-between">
                    <h3 className="text-md font-semibold text-slate-200 mb-4">System Operational Telemetry</h3>

                    <div className="flex-1 bg-slate-950 rounded-lg p-4 font-mono text-xs overflow-y-auto min-h-[180px] max-h-[220px] border border-slate-800 flex flex-col justify-center items-center text-center">
                        {!successData && !failureError && (
                            <p className="text-slate-500 italic">Awaiting intake dispatch transmission matrix...</p>
                        )}

                        {/* Happy Path Display Layout */}
                        {successData && (
                            <div className="w-full text-left space-y-3">
                                <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm mb-1">
                                    <CheckCircle2 size={16} />
                                    <span>COMMIT SUCCESSFUL</span>
                                </div>
                                <div className="space-y-1 text-slate-300 bg-slate-900 p-2.5 rounded border border-slate-800">
                                    <p>• Student Ref: <span className="text-white font-semibold">{successData.student_name}</span></p>
                                    <p>• Total Counted Absences: <span className="text-white">{successData.absences_count}</span></p>
                                    <p>• Track Delta: <span className="text-white">{successData.grade_trend}</span></p>
                                    <div className="mt-2 pt-2 border-t border-slate-800 flex items-center justify-between">
                                        <span>Calculated Risk Status:</span>
                                        <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                                            successData.risk_status === 'HIGH' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                                                successData.risk_status === 'MEDIUM' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                                                    'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                        }`}>
                                            {successData.risk_status}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Scenario 1 Failure Injection Warning Banner */}
                        {failureError && (
                            <div className="w-full text-left bg-red-950/40 border border-red-500/30 p-4 rounded-lg space-y-2">
                                <div className="flex items-center gap-2 text-red-400 font-bold text-sm">
                                    <AlertOctagon size={16} />
                                    <span>INJECTION ERROR RECOVERY</span>
                                </div>
                                <p className="text-slate-300 leading-relaxed text-[11px]">
                                    {failureError}
                                </p>
                                <div className="text-[10px] text-red-400 italic pt-1">
                                    * Status Code 400 Bad Request captured safely. Core execution pipeline remains online.
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}