import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShieldAlert, Send, Eye, Clock, ShieldX, HelpCircle, AlertCircle } from 'lucide-react';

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
    const fetchCases = async () => {
        try {
            const response = await axios.get('http://127.0.0.1:8000/api/cases/');
            setCases(response.data);
            if (response.data.length > 0 && !selectedCase) {
                setSelectedCase(response.data[0]);
            }
        } catch (err) {
            console.error("Error communicating with API database engine", err);
        }
    };

    useEffect(() => {
        fetchCases();
    }, []);

    const handleInterventionSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setSecurityAlert(null);
        setSystemSuccess(false);

        // Access the simulated role set in our App context navbar
        // If the user selects OPERATOR profile in the UI navbar, this gets caught by our security injection rule
        const activeProfileSelector = document.querySelector('select');
        const simulatedRole = activeProfileSelector ? activeProfileSelector.value : 'SUPERVISOR';

        const payload = {
            case_record: selectedCase.id,
            action_planned: actionPlanned,
            explanation: explanation,
            workflow_state: workflowState
        };

        try {
            const response = await axios.post(
                'http://127.0.0.1:8000/api/interventions/',
                payload,
                { headers: { 'X-User-Role': simulatedRole } } // Pass current active role context header
            );

            setSystemSuccess(true);
            setActionPlanned('');
            setExplanation('');
            fetchCases(); // Refresh analytics state
        } catch (error) {
            if (error.response && error.response.status === 403) {
                // Scenario 2 Failure Injection: Safely catch and visualize unauthorized block
                setSecurityAlert(error.response.data.error);
            } else if (error.response && error.response.data.explanation) {
                // Catch our 5-word minimum governance validation rule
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
            <div>
                <h2 className="text-2xl font-bold text-white tracking-tight">Supervisor Risk Matrix & Governance Desk</h2>
                <p className="text-sm text-slate-400 mt-1">
                    Role Workspace: <strong>Supervisor / Counselor</strong> — Authorized to coordinate drop-out mitigation pathways.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Active Risk Cases Roster Column */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                        <ShieldAlert size={16} className="text-amber-500" />
                        Flagged Risk Register
                    </h3>

                    <div className="space-y-2 max-h-[420px] overflow-y-auto">
                        {cases.length === 0 ? (
                            <p className="text-xs text-slate-500 italic p-4 text-center">No active flags populated yet.</p>
                        ) : (
                            cases.map((c) => (
                                <div
                                    key={c.id}
                                    onClick={() => { setSelectedCase(c); setSecurityAlert(null); setSystemSuccess(false); }}
                                    className={`p-3 rounded-lg border transition-all cursor-pointer ${
                                        selectedCase?.id === c.id
                                            ? 'bg-slate-800 border-emerald-500 shadow-md'
                                            : 'bg-slate-950/40 border-slate-800 hover:border-slate-700'
                                    }`}
                                >
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h4 className="text-xs font-mono font-bold text-slate-300">{c.student}</h4>
                                            <p className="text-sm font-semibold text-white mt-0.5">{c.student_details?.full_name || "Synthetic Case"}</p>
                                        </div>
                                        <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold ${
                                            c.risk_status === 'HIGH' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                        }`}>
                                            {c.risk_status}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-[11px] text-slate-400 mt-3 pt-2 border-t border-slate-800/50">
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
                        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl space-y-6">
                            {/* Selected Student Summary */}
                            <div className="flex justify-between items-center bg-slate-950 p-4 rounded-lg border border-slate-800">
                                <div>
                                    <span className="text-[10px] bg-slate-800 text-slate-400 font-mono px-2 py-0.5 rounded">CORE NODE ID: {selectedCase.student}</span>
                                    <h3 className="text-lg font-bold text-white mt-1">{selectedCase.student_details?.full_name}</h3>
                                </div>
                                <div className="text-right">
                                    <span className="text-xs text-slate-400 block">Current Metric Classification</span>
                                    <span className="text-sm font-bold text-red-400">{selectedCase.risk_status} RISK FLAG</span>
                                </div>
                            </div>

                            {/* Case Action Formulation Form */}
                            <form onSubmit={handleInterventionSubmit} className="space-y-4">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Log Accountable Decision Plan</h4>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-400 mb-2">Planned Action Protocol</label>
                                        <input
                                            type="text"
                                            required
                                            value={actionPlanned}
                                            onChange={(e) => setActionPlanned(e.target.value)}
                                            placeholder="e.g., Arrange psychological counselor review"
                                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-400 mb-2">Initial Workflow State Assignment</label>
                                        <select
                                            value={workflowState}
                                            onChange={(e) => setWorkflowState(e.target.value)}
                                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                                        >
                                            <option value="NEW">New Flag Open</option>
                                            <option value="IN_REVIEW">Active Diagnostic Evaluation</option>
                                            <option value="INTERVENTION">Structured Remediation Mobilized</option>
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-400 mb-1 flex items-center gap-1.5">
                                        Human-in-the-Loop Governance Explanation
                                        <HelpCircle size={12} className="text-slate-500" title="Governance requirement: Explain the rationale behind this selection to prevent black-box decisions." />
                                    </label>
                                    <span className="text-[10px] text-slate-500 block mb-2">* Minimum 5 words required by backend ethical constraints policy.</span>
                                    <textarea
                                        required
                                        rows={3}
                                        value={explanation}
                                        onChange={(e) => setExplanation(e.target.value)}
                                        placeholder="Provide detailed individual reasoning justifying this operational path..."
                                        className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-sans"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2 rounded-lg text-sm transition-colors flex items-center justify-center gap-2"
                                >
                                    <Send size={14} />
                                    Commit Accountable Intervention Pathway
                                </button>
                            </form>

                            {/* Visual Timeline and Feedback Banners */}
                            <div className="space-y-3 pt-2">
                                {/* Success Notification */}
                                {systemSuccess && (
                                    <div className="p-3 bg-emerald-950/40 border border-emerald-500/30 rounded-lg flex items-center gap-2 text-xs text-emerald-400">
                                        <AlertCircle size={14} />
                                        <span>Intervention logged cleanly. Action timeline state database nodes updated.</span>
                                    </div>
                                )}

                                {/* Scenario 2 Security Violation Injection Box */}
                                {securityAlert && (
                                    <div className="p-4 bg-red-950/40 border border-red-500/30 rounded-lg flex flex-col gap-1 text-xs text-red-400">
                                        <div className="flex items-center gap-2 font-bold uppercase tracking-wide">
                                            <ShieldX size={16} />
                                            <span>Security Rule Exception Intercepted</span>
                                        </div>
                                        <p className="text-slate-300 text-[11px] mt-1">{securityAlert}</p>
                                        <span className="text-[10px] text-red-400/80 italic mt-0.5">* Access violation trace locked into early_warning_system.log. Audit complete.</span>
                                    </div>
                                )}

                                {/* Graphical Timeline Visualization Layer */}
                                <div className="bg-slate-950 p-4 rounded-lg border border-slate-800">
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
                                        <Clock size={14} className="text-slate-400" />
                                        Visual Operational Tracking Progress
                                    </h4>

                                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-2 relative px-2">
                                        {/* Background connecting structural bar */}
                                        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-slate-800 -translate-y-1/2 hidden sm:block z-0"></div>

                                        {[
                                            { label: 'New Flag', code: 'NEW' },
                                            { label: 'In Review', code: 'IN_REVIEW' },
                                            { label: 'Intervention', code: 'INTERVENTION' },
                                            { label: 'Closed', code: 'CLOSED' }
                                        ].map((step, idx) => {
                                            const isActive = workflowState === step.code;
                                            return (
                                                <div key={idx} className="flex sm:flex-col items-center gap-3 sm:gap-2 z-10 w-full sm:w-auto">
                                                    <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs ${
                                                        isActive
                                                            ? 'bg-emerald-500 text-slate-950 ring-4 ring-emerald-500/20'
                                                            : 'bg-slate-800 text-slate-400 border border-slate-700'
                                                    }`}>
                                                        {idx + 1}
                                                    </div>
                                                    <span className={`text-xs font-medium ${isActive ? 'text-emerald-400 font-bold' : 'text-slate-400'}`}>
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
                        <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center text-slate-500 italic shadow-xl">
                            Select an active profile record node from the register matrix to build intervention flows.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}