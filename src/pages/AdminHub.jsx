import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Settings, BarChart3, Save, AlertCircle, RefreshCw, Layers, ShieldCheck } from 'lucide-react';

export default function AdminHub() {
    // Policy thresholds state
    const [policyId, setPolicyId] = useState(null);
    const [highAbs, setHighAbs] = useState(5);
    const [medAbs, setMedAbs] = useState(3);
    const [medGrade, setMedGrade] = useState(-2.0);

    // Monitoring stats state
    const [cases, setCases] = useState([]);
    const [stats, setStats] = useState({ total: 0, high: 0, medium: 0, low: 0 });

    // UI feedback state
    const [loadingPolicy, setLoadingPolicy] = useState(false);
    const [savingPolicy, setSavingPolicy] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    // Fetch current policy threshold rules
    const fetchPolicy = useCallback(async () => {
        setLoadingPolicy(true);
        setErrorMessage('');
        try {
            const response = await axios.get('http://127.0.0.1:8000/api/policies/');
            if (response.data && response.data.length > 0) {
                const activePolicy = response.data[0];
                setPolicyId(activePolicy.id);
                setHighAbs(activePolicy.high_absences_threshold);
                setMedAbs(activePolicy.medium_absences_threshold);
                setMedGrade(activePolicy.medium_grade_trend_threshold);
            }
        } catch (err) {
            console.error("Error loading system policies", err);
            setErrorMessage("Failed to load active system thresholds from backend.");
        } finally {
            setLoadingPolicy(false);
        }
    }, []);

    // Fetch active cases to compute outcome ratios
    const fetchStats = useCallback(async () => {
        try {
            const response = await axios.get('http://127.0.0.1:8000/api/cases/');
            const allCases = response.data;
            setCases(allCases);

            const counts = { total: allCases.length, high: 0, medium: 0, low: 0 };
            allCases.forEach(c => {
                if (c.risk_status === 'HIGH') counts.high++;
                else if (c.risk_status === 'MEDIUM') counts.medium++;
                else counts.low++;
            });
            setStats(counts);
        } catch (err) {
            console.error("Error compiling system metrics", err);
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchPolicy();
        fetchStats();
    }, [fetchPolicy, fetchStats]);

    // Handle policy update submission
    const handlePolicySave = async (e) => {
        e.preventDefault();
        setSavingPolicy(true);
        setSuccessMessage('');
        setErrorMessage('');

        const payload = {
            high_absences_threshold: parseInt(highAbs),
            medium_absences_threshold: parseInt(medAbs),
            medium_grade_trend_threshold: parseFloat(medGrade)
        };

        try {
            if (policyId) {
                const response = await axios.put(
                    `http://127.0.0.1:8000/api/policies/${policyId}/`,
                    payload,
                    { headers: { 'X-User-Role': 'ADMIN' } }
                );
                setPolicyId(response.data.id);
            } else {
                const response = await axios.post(
                    'http://127.0.0.1:8000/api/policies/',
                    payload,
                    { headers: { 'X-User-Role': 'ADMIN' } }
                );
                setPolicyId(response.data.id);
            }
            setSuccessMessage("System risk calculation policy updated successfully.");
            fetchStats();
        } catch (err) {
            console.error("Error saving policy configuration", err);
            if (err.response && err.response.data && err.response.data.error) {
                setErrorMessage(err.response.data.error);
            } else {
                setErrorMessage("Failed to modify policy. Enforce access control check.");
            }
        } finally {
            setSavingPolicy(false);
        }
    };

    const triggerUnauthorizedPolicyUpdate = async () => {
        setErrorMessage('');
        setSuccessMessage('');
        setSavingPolicy(true);
        try {
            await axios.put(
                `http://127.0.0.1:8000/api/policies/${policyId || 1}/`,
                { high_absences_threshold: 10 },
                { headers: { 'X-User-Role': 'OPERATOR' } }
            );
        } catch (err) {
            if (err.response && err.response.status === 403) {
                setErrorMessage(`Intercepted Block: ${err.response.data.error}`);
            } else {
                setErrorMessage("Blocked by permissions firewall checks.");
            }
        } finally {
            setSavingPolicy(false);
        }
    };

    const getPercentage = (count) => {
        if (stats.total === 0) return 0;
        return Math.round((count / stats.total) * 100);
    };

    return (
        <div className="space-y-6">
            {/* Context Heading */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-extrabold text-white tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                        System Policy & Outcomes Administration
                    </h2>
                    <p className="text-xs text-slate-400 mt-1">
                        Role Workspace: <span className="text-purple-400 font-semibold">Admin / Manager</span> — Configure global parameters and monitor outcomes.
                    </p>
                </div>
                <button
                    onClick={() => { fetchPolicy(); fetchStats(); setErrorMessage(''); setSuccessMessage(''); }}
                    className="p-2 bg-slate-900 border border-slate-800 rounded-lg hover:bg-slate-800 text-slate-300 transition-colors cursor-pointer self-start"
                    title="Refresh data"
                >
                    <RefreshCw size={16} />
                </button>
            </div>

            {/* Performance Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-5 shadow-md hover:border-slate-700/65 transition-all">
                    <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">Total Tracked Cases</span>
                    <h3 className="text-3xl font-extrabold text-white mt-1.5">{stats.total}</h3>
                    <p className="text-[10px] text-slate-500 mt-2 font-medium">Active student nodes in registry</p>
                </div>
                <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-5 shadow-md border-l-4 border-red-500 hover:border-slate-700/65 transition-all">
                    <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">High Risk Cohort</span>
                    <h3 className="text-3xl font-extrabold text-red-400 mt-1.5">{stats.high}</h3>
                    <p className="text-[10px] text-slate-500 mt-2 font-medium">{getPercentage(stats.high)}% of student base</p>
                </div>
                <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-5 shadow-md border-l-4 border-amber-500 hover:border-slate-700/65 transition-all">
                    <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">Medium Risk Cohort</span>
                    <h3 className="text-3xl font-extrabold text-amber-400 mt-1.5">{stats.medium}</h3>
                    <p className="text-[10px] text-slate-500 mt-2 font-medium">{getPercentage(stats.medium)}% of student base</p>
                </div>
                <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-5 shadow-md border-l-4 border-emerald-500 hover:border-slate-700/65 transition-all">
                    <span className="text-[10px] uppercase font-bold text-slate-450 tracking-wider">Low Risk Cohort</span>
                    <h3 className="text-3xl font-extrabold text-emerald-400 mt-1.5">{stats.low}</h3>
                    <p className="text-[10px] text-slate-500 mt-2 font-medium">{getPercentage(stats.low)}% of student base</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Threshold Settings Column */}
                <div className="lg:col-span-2 bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 shadow-xl flex flex-col justify-between space-y-6">
                    <div>
                        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 pb-4 border-b border-slate-800/65 mb-6">
                            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
                                <Settings size={18} className="text-purple-400" />
                                Rule-Based Classification Policies
                            </h3>
                            <button
                                type="button"
                                onClick={triggerUnauthorizedPolicyUpdate}
                                className="text-xs bg-red-500/10 hover:bg-red-500/20 text-red-400 font-semibold px-3.5 py-2 rounded-xl border border-red-500/20 transition-all cursor-pointer active:scale-95"
                            >
                                ⚡ Test RBAC Block (Failure Injection)
                            </button>
                        </div>

                        {loadingPolicy ? (
                            <div className="py-12 flex justify-center items-center">
                                <RefreshCw size={24} className="animate-spin text-purple-400" />
                            </div>
                        ) : (
                            <form onSubmit={handlePolicySave} className="space-y-5">
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                            High Risk Absences
                                        </label>
                                        <input
                                            type="number"
                                            required
                                            min="1"
                                            value={highAbs}
                                            onChange={(e) => setHighAbs(e.target.value)}
                                            className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 text-sm font-mono transition-all"
                                        />
                                        <span className="text-[10px] text-slate-500 mt-1 block">Flagged HIGH if absences &gt; limit</span>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                            Medium Risk Absences
                                        </label>
                                        <input
                                            type="number"
                                            required
                                            min="0"
                                            value={medAbs}
                                            onChange={(e) => setMedAbs(e.target.value)}
                                            className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 text-sm font-mono transition-all"
                                        />
                                        <span className="text-[10px] text-slate-500 mt-1 block">Flagged MEDIUM if absences &gt;= limit</span>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                            Medium Risk Grade Trend
                                        </label>
                                        <input
                                            type="number"
                                            step="0.1"
                                            required
                                            max="0"
                                            value={medGrade}
                                            onChange={(e) => setMedGrade(e.target.value)}
                                            className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 text-sm font-mono transition-all"
                                        />
                                        <span className="text-[10px] text-slate-500 mt-1 block">Flagged MEDIUM if grade delta &lt;= limit</span>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={savingPolicy}
                                    className="w-full bg-purple-600 hover:bg-purple-500 disabled:bg-slate-800 disabled:text-slate-550 transition-all font-semibold py-3 rounded-xl text-sm flex items-center justify-center gap-2 mt-4 shadow-[0_4px_25px_rgba(168,85,247,0.15)] cursor-pointer active:scale-[0.99]"
                                >
                                    {savingPolicy ? (
                                        <RefreshCw size={16} className="animate-spin" />
                                    ) : (
                                        <Save size={16} />
                                    )}
                                    Commit Global Policy Matrix
                                </button>
                            </form>
                        )}
                    </div>

                    {/* Operational Feedback Box */}
                    <div className="mt-4">
                        {successMessage && (
                            <div className="p-3.5 bg-emerald-950/20 border border-emerald-500/20 rounded-xl flex items-center gap-2.5 text-xs text-emerald-400 font-medium">
                                <ShieldCheck size={16} />
                                <span>{successMessage}</span>
                            </div>
                        )}

                        {errorMessage && (
                            <div className="p-3.5 bg-red-950/20 border border-red-500/20 rounded-xl flex items-center gap-2.5 text-xs text-red-400 font-medium">
                                <AlertCircle size={16} />
                                <span>{errorMessage}</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Outcome Analytics Distribution Chart */}
                <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 shadow-xl flex flex-col justify-between space-y-6">
                    <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200 mb-6 flex items-center gap-2 pb-3 border-b border-slate-900">
                            <BarChart3 size={18} className="text-purple-400" />
                            Macro Outcome Ratios
                        </h3>

                        {stats.total === 0 ? (
                            <div className="py-16 text-center text-slate-500 italic text-xs">Awaiting data stream...</div>
                        ) : (
                            <div className="space-y-5">
                                <div className="space-y-1.5">
                                    <div className="flex justify-between text-[10px] font-bold text-slate-450 tracking-wider">
                                        <span>HIGH RISK COHORT</span>
                                        <span>{getPercentage(stats.high)}%</span>
                                    </div>
                                    <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-slate-900">
                                        <div className="bg-gradient-to-r from-red-500 to-rose-500 h-full rounded-full transition-all duration-500" style={{ width: `${getPercentage(stats.high)}%` }}></div>
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <div className="flex justify-between text-[10px] font-bold text-slate-450 tracking-wider">
                                        <span>MEDIUM RISK COHORT</span>
                                        <span>{getPercentage(stats.medium)}%</span>
                                    </div>
                                    <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-slate-900">
                                        <div className="bg-gradient-to-r from-amber-500 to-yellow-500 h-full rounded-full transition-all duration-500" style={{ width: `${getPercentage(stats.medium)}%` }}></div>
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <div className="flex justify-between text-[10px] font-bold text-slate-450 tracking-wider">
                                        <span>LOW RISK COHORT</span>
                                        <span>{getPercentage(stats.low)}%</span>
                                    </div>
                                    <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-slate-900">
                                        <div className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-full transition-all duration-500" style={{ width: `${getPercentage(stats.low)}%` }}></div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 text-[10px] text-slate-500 leading-normal font-medium">
                        * Threshold configurations directly modify the automatic evaluation engine inside the Django database. Existing records are recomputed dynamically.
                    </div>
                </div>
            </div>

            {/* Ingested Cases Summary Matrix */}
            <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 shadow-xl space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 pb-3 border-b border-slate-800/60">
                    <Layers size={18} className="text-purple-400" />
                    Student Node Ingestion Log
                </h3>

                <div className="overflow-x-auto pr-1">
                    <table className="w-full text-left text-xs border-collapse">
                        <thead>
                            <tr className="border-b border-slate-900 text-slate-450 font-bold uppercase tracking-wider">
                                <th className="pb-3 pr-4 font-semibold">Student ID</th>
                                <th className="pb-3 pr-4 font-semibold">Full Name</th>
                                <th className="pb-3 pr-4 font-semibold">Absences</th>
                                <th className="pb-3 pr-4 font-semibold">Grade Delta</th>
                                <th className="pb-3 pr-4 font-semibold">Calculated Risk</th>
                                <th className="pb-3 font-semibold">Last Ingest Sync</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-900 text-slate-300 font-medium">
                            {cases.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="py-6 text-center text-slate-550 italic">No case records in core domain layer database.</td>
                                </tr>
                            ) : (
                                cases.map(c => (
                                    <tr key={c.id} className="hover:bg-slate-800/20 transition-all">
                                        <td className="py-3.5 font-mono text-purple-400">{c.student}</td>
                                        <td className="py-3.5 text-white">{c.student_details?.full_name || "Synthetic Record"}</td>
                                        <td className="py-3.5 font-mono">{c.absences_count}</td>
                                        <td className="py-3.5 font-mono">{c.grade_trend}</td>
                                        <td className="py-3.5">
                                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold ${
                                                c.risk_status === 'HIGH' ? 'bg-red-500/10 text-red-400 border border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.1)]' :
                                                c.risk_status === 'MEDIUM' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                                                'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                            }`}>
                                                {c.risk_status}
                                            </span>
                                        </td>
                                        <td className="py-3.5 text-slate-500 font-mono">{new Date(c.updated_at).toLocaleString()}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
