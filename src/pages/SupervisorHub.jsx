import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { ShieldAlert, Send, Clock, ShieldX, HelpCircle, AlertCircle, RefreshCw } from 'lucide-react';

export default function SupervisorHub() {
    const [cases, setCases] = useState([]);
    const [selectedCase, setSelectedCase] = useState(null);

    // Form action inputs
    const [actionPlanned, setActionPlanned] = useState('');
    const [explanation, setExplanation] = useState('');
    const [workflowState, setWorkflowState] = useState('NEW');

    // State response monitoring
    const [loading, setLoading] = useState(false);
    const [securityAlert, setSecurityAlert] = useState(null);
    const [systemSuccess, setSystemSuccess] = useState(false);

    // Fetch active cases from Django database
    const fetchCases = useCallback(async () => {
        try {
            const response = await axios.get('http://127.0.0.1:8000/api/cases/');
            setCases(response.data);
            setSelectedCase(prev => {
                if (response.data.length > 0 && !prev) {
                    return response.data[0];
                }
                return prev;
            });
        } catch (err) {
            console.error("Error communicating with API database engine", err);
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchCases();
    }, [fetchCases]);

    const handleInterventionSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setSecurityAlert(null);
        setSystemSuccess(false);

        const activeProfileSelector = document.querySelector('select');
        const simulatedRole = activeProfileSelector ? activeProfileSelector.value : 'SUPERVISOR';

        const payload = {
            case_record: selectedCase.id,
            action_planned: actionPlanned,
            explanation: explanation,
            workflow_state: workflowState
        };

        try {
            await axios.post(
                'http://127.0.0.1:8000/api/interventions/',
                payload,
                { headers: { 'X-User-Role': simulatedRole } }
            );

            setSystemSuccess(true);
            setActionPlanned('');
            setExplanation('');
            fetchCases();
        } catch (error) {
            if (error.response && error.response.status === 403) {
                setSecurityAlert(error.response.data.error);
            } else if (error.response && error.response.data.explanation) {
                setSecurityAlert(error.response.data.explanation[0]);
            } else {
                setSecurityAlert("An unexpected processing failure occurred on the API layer.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Title Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-extrabold text-white tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                        Supervisor Risk Matrix & Triage Desk
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                        Role Workspace: <span className="text-indigo-400 font-semibold">Supervisor / Counselor</span> — Authorized to design case interventions.
                    </p>
                </div>
                <button
                    onClick={() => { fetchCases(); setSecurityAlert(null); setSystemSuccess(false); }}
                    className="p-2 bg-slate-900 border border-slate-800 rounded-lg hover:bg-slate-800 text-slate-300 transition-colors cursor-pointer self-start"
                    title="Refresh register"
                >
                    <RefreshCw size={16} />
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Active Risk Cases Roster Column */}
                <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-5 shadow-xl space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 border-b border-slate-800/60 pb-3">
                        <ShieldAlert size={16} className="text-amber-500" />
                        Flagged Risk Register
                    </h3>

                    <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                        {cases.length === 0 ? (
                            <p className="text-xs text-slate-500 italic p-6 text-center">No active student flags populated.</p>
                        ) : (
                            cases.map((c) => (
                                <div
                                    key={c.id}
                                    onClick={() => { setSelectedCase(c); setSecurityAlert(null); setSystemSuccess(false); }}
                                    className={`p-4 rounded-xl border transition-all cursor-pointer ${
                                        selectedCase?.id === c.id
                                            ? 'bg-slate-800/80 border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.1)]'
                                            : 'bg-slate-950/40 border-slate-850 hover:border-slate-700/60'
                                    }`}
                                >
                                    <div className="flex justify-between items-start gap-2">
                                        <div>
                                            <h4 className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">{c.student}</h4>
                                            <p className="text-sm font-bold text-white mt-1 leading-tight">{c.student_details?.full_name || "Synthetic Student"}</p>
                                        </div>
                                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold tracking-wide ${
                                            c.risk_status === 'HIGH' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                        }`}>
                                            {c.risk_status}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-[11px] text-slate-400 mt-4 pt-2 border-t border-slate-850/50 font-medium">
                                        <span>Absences: <strong className="text-slate-200">{c.absences_count}</strong></span>
                                        <span>Grade Delta: <strong className="text-slate-200">{c.grade_trend}</strong></span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Mitigation Formulation and Visual Timeline Tracking Board */}
                <div className="lg:col-span-2 space-y-6">
                    {selectedCase ? (
                        <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 shadow-xl space-y-6">
                            {/* Selected Student Summary */}
                            <div className="flex justify-between items-center bg-slate-950/70 p-4 rounded-xl border border-slate-800/60">
                                <div>
                                    <span className="text-[9px] bg-slate-900 text-slate-400 font-mono px-2 py-0.5 rounded border border-slate-800">CORE NODE ID: {selectedCase.student}</span>
                                    <h3 className="text-lg font-bold text-white mt-1.5">{selectedCase.student_details?.full_name}</h3>
                                </div>
                                <div className="text-right">
                                    <span className="text-[10px] text-slate-400 block tracking-wide">Dynamic Evaluation</span>
                                    <span className="text-sm font-extrabold text-red-400 uppercase tracking-wider">{selectedCase.risk_status} RISK FLAG</span>
                                </div>
                            </div>

                            {/* Case Action Formulation Form */}
                            <form onSubmit={handleInterventionSubmit} className="space-y-4">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 pb-2 border-b border-slate-800/50">Log Accountable Decision Plan</h4>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Planned Action Protocol</label>
                                        <input
                                            type="text"
                                            required
                                            value={actionPlanned}
                                            onChange={(e) => setActionPlanned(e.target.value)}
                                            placeholder="e.g., Arrange psychological counselor review"
                                            className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Workflow State Assignment</label>
                                        <select
                                            value={workflowState}
                                            onChange={(e) => setWorkflowState(e.target.value)}
                                            className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 cursor-pointer transition-all"
                                        >
                                            <option value="NEW">New Flag Open</option>
                                            <option value="IN_REVIEW">Active Diagnostic Evaluation</option>
                                            <option value="INTERVENTION">Structured Remediation Mobilized</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                        Human-in-the-Loop Governance Explanation
                                        <HelpCircle size={12} className="text-slate-500 hover:text-slate-300" title="Governance requirement: Explain the rationale behind this selection to prevent black-box decisions." />
                                    </label>
                                    <span className="text-[10px] text-slate-500 block">* Minimum 5 words required by backend ethical constraints policy.</span>
                                    <textarea
                                        required
                                        rows={3}
                                        value={explanation}
                                        onChange={(e) => setExplanation(e.target.value)}
                                        placeholder="Provide detailed individual reasoning justifying this operational path..."
                                        className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all font-sans"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-xl text-sm transition-all flex items-center justify-center gap-2 shadow-[0_4px_25px_rgba(99,102,241,0.15)] cursor-pointer active:scale-[0.99]"
                                >
                                    <Send size={14} />
                                    Commit Accountable Intervention Pathway
                                </button>
                            </form>

                            {/* Visual Timeline and Feedback Banners */}
                            <div className="space-y-4 pt-2">
                                {/* Success Notification */}
                                {systemSuccess && (
                                    <div className="p-4 bg-emerald-950/20 border border-emerald-500/20 rounded-xl flex items-center gap-3 text-xs text-emerald-400 font-medium">
                                        <AlertCircle size={16} />
                                        <span>Intervention logged cleanly. Action timeline state database nodes updated.</span>
                                    </div>
                                )}

                                {/* Scenario 2 Security Violation Injection Box */}
                                {securityAlert && (
                                    <div className="p-4 bg-red-950/20 border border-red-500/20 rounded-xl flex flex-col gap-1.5 text-xs text-red-400 font-medium">
                                        <div className="flex items-center gap-2 font-bold uppercase tracking-wide">
                                            <ShieldX size={16} />
                                            <span>Security Rule Exception Intercepted</span>
                                        </div>
                                        <p className="text-slate-350 text-[11px] mt-1">{securityAlert}</p>
                                        <span className="text-[10px] text-red-400/80 italic mt-0.5 border-t border-red-500/10 pt-1.5">* Access violation trace locked into early_warning_system.log. Audit complete.</span>
                                    </div>
                                )}

                                {/* Graphical Timeline Visualization Layer */}
                                <div className="bg-slate-950/70 p-5 rounded-xl border border-slate-800/60 space-y-4">
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 pb-2 border-b border-slate-900">
                                        <Clock size={14} className="text-slate-400" />
                                        Visual Case Progress Flow
                                    </h4>

                                    <div className="flex flex-col sm:flex-row items-center justify-between gap-6 sm:gap-2 relative px-4 pt-2">
                                        {/* Background connecting structural bar */}
                                        <div className="absolute top-5 left-0 right-0 h-0.5 bg-slate-800/80 -translate-y-1/2 hidden sm:block z-0"></div>

                                        {[
                                            { label: 'New Flag', code: 'NEW' },
                                            { label: 'In Review', code: 'IN_REVIEW' },
                                            { label: 'Intervention', code: 'INTERVENTION' },
                                            { label: 'Closed', code: 'CLOSED' }
                                        ].map((step, idx) => {
                                            const isActive = workflowState === step.code;
                                            return (
                                                <div key={idx} className="flex sm:flex-col items-center gap-3 sm:gap-2 z-10 w-full sm:w-auto relative">
                                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                                                        isActive
                                                            ? 'bg-indigo-500 text-white ring-4 ring-indigo-500/20 shadow-[0_0_10px_rgba(99,102,241,0.3)]'
                                                            : 'bg-slate-900 text-slate-450 border border-slate-800'
                                                    }`}>
                                                        {idx + 1}
                                                    </div>
                                                    <span className={`text-[11px] font-semibold tracking-wide ${isActive ? 'text-indigo-400 font-bold' : 'text-slate-400'}`}>
                                                        {step.label}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-12 text-center text-slate-500 italic shadow-xl">
                            Select an active student node from the register matrix to build intervention flows.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}