import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, TrendingUp, Euro, Calendar, Landmark, Percent, Table, BarChart as ReBarChart } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar, Legend } from 'recharts';
import html2pdf from 'html2pdf.js';

const CompoundInterestCalculator = ({ theme, onBack }) => {
    const isDark = theme === 'dark';

    // State
    const [initialAmount, setInitialAmount] = useState(1000);
    const [monthlyContribution, setMonthlyContribution] = useState(100);

    // Duration State: Replaces simple 'years'
    const [duration, setDuration] = useState(10);
    const [durationUnit, setDurationUnit] = useState('years'); // 'years' | 'months'

    const [interestRate, setInterestRate] = useState(7);
    const [compoundingFrequency, setCompoundingFrequency] = useState(12); // monthly
    const [inflationRate, setInflationRate] = useState(2);
    const [taxRate, setTaxRate] = useState(19);

    const [data, setData] = useState([]);
    const [totals, setTotals] = useState({ totalBalance: 0, totalContributions: 0, totalInterest: 0 });
    const [isExporting, setIsExporting] = useState(false);

    // Calculation Logic
    const calculate = () => {
        const annualInflation = inflationRate / 100;

        // 1. Determine total months
        const totalMonths = durationUnit === 'years'
            ? Math.round(duration * 12)
            : Math.round(duration);

        // 2. Interest Interval
        const interestInterval = 12 / compoundingFrequency;

        let curBal = initialAmount;
        let totInv = initialAmount;
        // Trackers for Income Projection
        let yearlyIncomeWith = 0;
        let yearlyIncomeWithout = 0;

        const dataPoints = [];

        // Initial Data Point
        dataPoints.push({
            year: 0,
            balance: Math.round(curBal),
            invested: Math.round(totInv),
            realValue: Math.round(curBal),
            incomeWith: 0,
            incomeWithout: 0
        });

        // 3. Simulation Loop
        for (let m = 1; m <= totalMonths; m++) {
            // Monthly Contribution
            curBal += monthlyContribution;
            totInv += monthlyContribution;

            // Apply Interest
            if (m % interestInterval === 0) {
                const periodRate = (interestRate / 100) / compoundingFrequency;

                // Scenario 1: With Reinvestment (Compound)
                const intWith = curBal * periodRate;
                curBal += intWith;
                yearlyIncomeWith += intWith;

                // Scenario 2: Without Reinvestment (Simple on Principal)
                // In this scenario, we assume you withdraw the interest, so the 'principal' for interest calculation
                // is just the total invested amount (which grows by contributions).
                const intWithout = totInv * periodRate;
                yearlyIncomeWithout += intWithout;
            }

            // Record Annual Data
            if (m % 12 === 0 || m === totalMonths) {
                const yearsPassed = parseFloat((m / 12).toFixed(1));

                // Real Value (adjust for inflation)
                const real = curBal / Math.pow(1 + annualInflation, yearsPassed);

                // Push data (avoid duplicates for fractional years matching end)
                const last = dataPoints[dataPoints.length - 1];
                if (!last || last.year !== yearsPassed) {
                    dataPoints.push({
                        year: yearsPassed,
                        balance: Math.round(curBal),
                        invested: Math.round(totInv),
                        realValue: Math.round(real),
                        incomeWith: Math.round(yearlyIncomeWith),
                        incomeWithout: Math.round(yearlyIncomeWithout)
                    });

                    // Reset annual income trackers for the next year
                    yearlyIncomeWith = 0;
                    yearlyIncomeWithout = 0;
                }
            }
        }

        const lastBal = curBal;
        const lastInv = totInv;
        const totInt = lastBal - lastInv;
        const netBal = lastInv + (totInt * (1 - taxRate / 100));

        setData(dataPoints);
        setTotals({
            totalBalance: Math.round(lastBal),
            totalContributions: Math.round(lastInv),
            totalInterest: Math.round(totInt),
            netBalance: Math.round(netBal)
        });
    };

    useEffect(() => {
        calculate();
    }, [initialAmount, monthlyContribution, duration, durationUnit, interestRate, compoundingFrequency, inflationRate, taxRate]);

    const handleDownloadPDF = async () => {
        setIsExporting(true);
        setTimeout(async () => {
            const element = document.getElementById('compound-interest-report');
            const originalWidth = element.style.width;
            element.style.width = '1200px';

            const opt = {
                margin: [10, 15, 15, 15],
                filename: `Informe_Proyeccion_${new Date().toLocaleDateString('es-ES').replace(/\//g, '-')}.pdf`,
                image: { type: 'jpeg', quality: 0.98 },
                enableLinks: false,
                html2canvas: {
                    scale: 2,
                    useCORS: true,
                    logging: false,
                    windowWidth: 1200,
                    scrollY: 0
                },
                pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
            };

            try {
                await html2pdf().set(opt).from(element).save();
            } catch (error) {
                console.error("PDF generation failed", error);
                alert("Hubo un error al generar el PDF. Por favor intenta de nuevo.");
            } finally {
                element.style.width = originalWidth;
                setIsExporting(false);
            }
        }, 500);
    };

    // --- STYLES ---
    const cardClass = isDark
        ? "bg-gray-900/40 backdrop-blur-xl border border-yellow-500/20 shadow-2xl rounded-2xl p-6"
        : "bg-white/80 backdrop-blur-xl border border-yellow-200 shadow-xl rounded-2xl p-6";

    const inputClass = isDark
        ? "bg-black/40 border border-gray-700 rounded-xl px-4 py-2 focus:outline-none focus:border-yellow-500 text-white w-full"
        : "bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 focus:outline-none focus:border-yellow-500 text-gray-900 w-full";

    const labelClass = isDark
        ? "text-gray-400 text-xs mb-1 block uppercase tracking-wider font-bold"
        : "text-gray-600 text-xs mb-1 block uppercase tracking-wider font-bold";


    // ----------------------------------------------------
    //  VIEW: PROFESSIONAL REPORT (Export Only)
    // ----------------------------------------------------
    if (isExporting) {
        return (
            <div id="compound-interest-report" className="bg-white text-gray-900 font-sans p-8 mx-auto" style={{ width: '1200px' }}>
                {/* HEAD */}
                <div className="flex justify-between items-end border-b-4 border-gray-900 pb-6 mb-8">
                    <div>
                        <h1 className="text-5xl font-black text-gray-900 tracking-tighter mb-1">BolsaIA</h1>
                        <p className="text-gray-500 font-medium tracking-wide uppercase text-sm">Plataforma de Inteligencia Financiera</p>
                    </div>
                    <div className="text-right">
                        <div className="bg-gray-100 px-6 py-2 rounded-lg inline-block">
                            <h2 className="text-xl font-bold text-gray-800 uppercase">Informe de Proyección</h2>
                            <p className="text-sm text-gray-500 font-mono mt-1">{new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                        </div>
                    </div>
                </div>

                {/* SUMMARY GRID */}
                <div className="grid grid-cols-12 gap-8 mb-8">
                    {/* PARAMS */}
                    <div className="col-span-4 bg-gray-50 p-6 rounded-xl border border-gray-200">
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6 border-b border-gray-200 pb-2">Parámetros Configurados</h3>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-gray-600">Capital Inicial</span>
                                <span className="font-bold text-gray-900 text-lg">€{initialAmount.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-gray-600">Aportación Mensual</span>
                                <span className="font-bold text-gray-900 text-lg">€{monthlyContribution.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-gray-600">Duración</span>
                                <span className="font-bold text-gray-900 text-lg">{duration} {durationUnit === 'years' ? 'Años' : 'Meses'}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-gray-600">Rentabilidad Est.</span>
                                <span className="font-bold text-green-600 text-lg">{interestRate}%</span>
                            </div>
                        </div>
                    </div>

                    {/* RESULTS CARDS */}
                    <div className="col-span-8 grid grid-cols-2 gap-4">
                        <div className="bg-yellow-50 p-6 rounded-xl border border-yellow-100 flex flex-col justify-between">
                            <div className="flex justify-between items-start mb-2">
                                <span className="text-xs font-bold text-yellow-700 uppercase tracking-wider">Saldo Final Bruto</span>
                                <TrendingUp className="text-yellow-600" size={24} />
                            </div>
                            <span className="text-4xl font-black text-yellow-600 tracking-tight mt-auto">€{totals.totalBalance.toLocaleString()}</span>
                            <span className="text-xs text-yellow-600/70 mt-2 font-medium">Sin ajustar por inflación</span>
                        </div>
                        <div className="bg-blue-50 p-6 rounded-xl border border-blue-100 flex flex-col justify-between">
                            <div className="flex justify-between items-start mb-2">
                                <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">Total Invertido</span>
                                <Euro className="text-blue-600" size={24} />
                            </div>
                            <span className="text-4xl font-black text-blue-600 tracking-tight mt-auto">€{totals.totalContributions.toLocaleString()}</span>
                            <span className="text-xs text-blue-600/70 mt-2 font-medium">Capital propio aportado</span>
                        </div>
                        <div className="bg-green-50 p-6 rounded-xl border border-green-100 flex flex-col justify-between">
                            <div className="flex justify-between items-start mb-2">
                                <span className="text-xs font-bold text-green-700 uppercase tracking-wider">Intereses Generados</span>
                                <Percent className="text-green-600" size={24} />
                            </div>
                            <span className="text-4xl font-black text-green-600 tracking-tight mt-auto">€{totals.totalInterest.toLocaleString()}</span>
                        </div>
                        <div className="bg-white p-6 rounded-xl border-l-4 border-red-500 border-t border-r border-b border-gray-200 flex flex-col justify-between">
                            <div className="flex justify-between items-start mb-2">
                                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Poder Adquisitivo Real</span>
                                <Landmark className="text-red-500" size={24} />
                            </div>
                            <span className="text-4xl font-black text-gray-800 tracking-tight mt-auto">€{data[data.length - 1]?.realValue.toLocaleString()}</span>
                            <span className="text-xs text-red-500 mt-2 font-bold">Inflación {inflationRate}%</span>
                        </div>
                    </div>
                </div>

                {/* CHART */}
                <div className="mb-10 bg-white p-6 rounded-xl border border-gray-200">
                    <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                        <span className="w-2 h-6 bg-yellow-500 rounded-sm"></span> Visualización del Crecimiento
                    </h3>
                    <div style={{ height: '300px', width: '100%' }}>
                        <ResponsiveContainer>
                            <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="printColorBalance" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#ca8a04" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#ca8a04" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                                <XAxis dataKey="year" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#9ca3af" fontSize={12} tickFormatter={val => `€${val / 1000}k`} tickLine={false} axisLine={false} />
                                <Area type="monotone" dataKey="balance" stroke="#ca8a04" strokeWidth={3} fill="url(#printColorBalance)" />
                                <Area type="monotone" dataKey="invested" stroke="#2563eb" strokeWidth={2} fill="none" />
                                <Line type="monotone" dataKey="realValue" stroke="#ef4444" strokeWidth={2} strokeDasharray="4 4" dot={false} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                    {/* LEGEND */}
                    <div className="flex justify-center gap-8 mt-4">
                        <div className="flex items-center gap-2 text-xs font-bold text-gray-600"><div className="w-3 h-3 bg-yellow-600 rounded-full"></div> Saldo Total</div>
                        <div className="flex items-center gap-2 text-xs font-bold text-gray-600"><div className="w-3 h-3 bg-blue-600 rounded-full"></div> Capital Invertido</div>
                        <div className="flex items-center gap-2 text-xs font-bold text-gray-600"><div className="w-3 h-3 bg-red-500 rounded-full"></div> Valor Real</div>
                    </div>
                </div>

                {/* INCOME PROJECTION CHART (NEW) */}
                <div className="mb-10 bg-white p-6 rounded-xl border border-gray-200">
                    <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                        <span className="w-2 h-6 bg-blue-500 rounded-sm"></span> Proyección de Ingresos
                    </h3>
                    <div style={{ height: '300px', width: '100%' }}>
                        <ResponsiveContainer>
                            <BarChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                                <XAxis dataKey="year" stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#9ca3af" fontSize={12} tickFormatter={val => `€${val}`} tickLine={false} axisLine={false} />
                                <Tooltip
                                    cursor={{ fill: 'transparent' }}
                                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #ddd', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                    formatter={(value, name) => [`€${value.toLocaleString()}`, name === 'incomeWith' ? 'Estimado con Reinv.' : 'Estimado (Sin Reinv.)']}
                                    labelFormatter={(year) => `Año ${year}`}
                                />
                                <Legend iconType="circle" />
                                <Bar dataKey="incomeWithout" name="Estimado (Sin Reinv.)" fill="#10b981" radius={[4, 4, 0, 0]} barSize={20} />
                                <Bar dataKey="incomeWith" name="Estimado con Reinv." fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={20} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* TABLE */}
                <div>
                    <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                        <span className="w-2 h-6 bg-gray-800 rounded-sm"></span> Desglose Temporal Detallado
                    </h3>
                    <div className="border border-gray-200 rounded-lg overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-100 text-gray-600 font-bold uppercase text-xs">
                                <tr>
                                    <th className="py-3 px-4 text-left border-b border-gray-200">Año</th>
                                    <th className="py-3 px-4 text-right border-b border-gray-200">Capital Aportado</th>
                                    <th className="py-3 px-4 text-right border-b border-gray-200">Interés Compuesto</th>
                                    <th className="py-3 px-4 text-right border-b border-gray-200 bg-yellow-50/50">Saldo Total</th>
                                    <th className="py-3 px-4 text-right border-b border-gray-200 border-l border-gray-200">Poder Adquisitivo</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {data.map((row, index) => (
                                    <tr key={row.year} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                                        <td className="py-2 px-4 font-bold text-gray-900">{row.year}</td>
                                        <td className="py-2 px-4 text-right text-gray-600 font-mono">€{row.invested.toLocaleString()}</td>
                                        <td className="py-2 px-4 text-right text-green-600 font-mono font-medium">+€{(row.balance - row.invested).toLocaleString()}</td>
                                        <td className="py-2 px-4 text-right text-yellow-500 font-bold">€{row.balance.toLocaleString()}</td>
                                        <td className="py-2 px-4 text-right text-red-400 opacity-75">€{row.realValue.toLocaleString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="mt-8 pt-8 border-t border-gray-200 text-center text-xs text-gray-400">
                        <p>Informe generado automáticamente por BolsaIA. Los resultados son proyecciones estimadas y no garantizan rendimientos futuros.</p>
                        <p className="mt-1">© {new Date().getFullYear()} BolsaIA Pro.</p>
                    </div>
                </div>
            </div>
        );
    }

    // ----------------------------------------------------
    //  VIEW: APP INTERACTIVE (Default)
    // ----------------------------------------------------
    return (
        <div className="max-w-6xl mx-auto py-8 px-4">
            <div className="flex items-center justify-between mb-8">
                <button onClick={onBack} className="flex items-center gap-2 text-yellow-600 hover:text-yellow-500 transition-colors">
                    <ArrowLeft size={20} />
                    <span className="font-semibold">Volver</span>
                </button>
                <h2 className={`text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-yellow-300 via-yellow-500 to-yellow-600`}>
                    Interés Compuesto PRO
                </h2>
                <div className="w-20"></div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* INPUTS */}
                <div className={cardClass}>
                    <h3 className="text-xl font-bold text-yellow-500 mb-6 flex items-center gap-2">
                        <Landmark size={20} /> Parámetros
                    </h3>

                    <div className="space-y-4">
                        <div>
                            <label className={labelClass}>Capital Inicial (€)</label>
                            <div className="relative">
                                <span className="absolute left-3 top-2.5 text-gray-500">€</span>
                                <input type="number" value={initialAmount} onChange={e => setInitialAmount(Number(e.target.value))} className={`${inputClass} pl-8`} />
                            </div>
                        </div>

                        <div>
                            <label className={labelClass}>Aportación Mensual (€)</label>
                            <div className="relative">
                                <span className="absolute left-3 top-2.5 text-gray-500">€</span>
                                <input type="number" value={monthlyContribution} onChange={e => setMonthlyContribution(Number(e.target.value))} className={`${inputClass} pl-8`} />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className={labelClass}>Duración</label>
                                <div className="flex gap-2">
                                    <input
                                        type="number"
                                        value={duration}
                                        onChange={e => setDuration(Number(e.target.value))}
                                        className={`${inputClass} w-2/3`}
                                    />
                                    <select
                                        value={durationUnit}
                                        onChange={e => setDurationUnit(e.target.value)}
                                        className={`${inputClass} w-1/3 px-1 text-sm bg-transparent`}
                                    >
                                        <option value="years" className="text-black">Años</option>
                                        <option value="months" className="text-black">Meses</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className={labelClass}>Interés Anual (%)</label>
                                <input type="number" value={interestRate} onChange={e => setInterestRate(Number(e.target.value))} className={inputClass} />
                            </div>
                        </div>

                        <div>
                            <label className={labelClass}>Frecuencia de Capitalización</label>
                            <select value={compoundingFrequency} onChange={e => setCompoundingFrequency(Number(e.target.value))} className={inputClass}>
                                <option value={12}>Mensual (Recomendado)</option>
                                <option value={4}>Trimestral</option>
                                <option value={1}>Anual</option>
                            </select>
                        </div>

                        <div className="pt-4 border-t border-gray-700/50">
                            <h4 className="text-sm font-bold text-gray-500 mb-3">OPCIONES AVANZADAS</h4>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className={labelClass}>Inflación (%)</label>
                                    <input type="number" value={inflationRate} onChange={e => setInflationRate(Number(e.target.value))} className={inputClass} />
                                </div>
                                <div>
                                    <label className={labelClass}>Impuestos (%)</label>
                                    <input type="number" value={taxRate} onChange={e => setTaxRate(Number(e.target.value))} className={inputClass} />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* RESULTS */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className={`${cardClass} flex flex-col items-center justify-center py-4`}>
                            <span className="text-[10px] text-gray-500 uppercase font-bold">Saldo Final</span>
                            <span className="text-2xl font-black text-yellow-500">€{totals.totalBalance.toLocaleString()}</span>
                        </div>
                        <div className={`${cardClass} flex flex-col items-center justify-center py-4`}>
                            <span className="text-[10px] text-gray-500 uppercase font-bold">Total Invertido</span>
                            <span className="text-2xl font-black text-blue-500">€{totals.totalContributions.toLocaleString()}</span>
                        </div>
                        <div className={`${cardClass} flex flex-col items-center justify-center py-4`}>
                            <span className="text-[10px] text-gray-500 uppercase font-bold">Intereses Brutos</span>
                            <span className="text-2xl font-black text-green-500">€{totals.totalInterest.toLocaleString()}</span>
                        </div>
                        <div className={`${cardClass} flex flex-col items-center justify-center py-4 border-l-4 border-l-red-500`}>
                            <span className="text-[10px] text-gray-500 uppercase font-bold">Real (Inflación)</span>
                            <span className="text-2xl font-black text-red-500">€{data[data.length - 1]?.realValue.toLocaleString()}</span>
                        </div>
                    </div>

                    <div className={`${cardClass} h-[400px]`}>
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold flex items-center gap-2">
                                <TrendingUp size={20} className="text-yellow-500" /> Proyección Temporal
                            </h3>
                            <div className="flex gap-4 text-[10px] uppercase font-bold">
                                <div className="flex items-center gap-1"><div className="w-3 h-3 bg-blue-500 rounded-full"></div> Invertido</div>
                                <div className="flex items-center gap-1"><div className="w-3 h-3 bg-yellow-500 rounded-full"></div> Total</div>
                                <div className="flex items-center gap-1"><div className="w-3 h-3 bg-red-500 rounded-full"></div> Real</div>
                            </div>
                        </div>
                        <ResponsiveContainer width="100%" height="90%">
                            <AreaChart data={data}>
                                <defs>
                                    <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#eab308" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#eab308" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorInvested" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#333" : "#ddd"} vertical={false} />
                                <XAxis dataKey="year" stroke={isDark ? "#888" : "#666"} fontSize={12} label={{ value: 'Años', position: 'insideBottom', offset: -5 }} />
                                <YAxis stroke={isDark ? "#888" : "#666"} fontSize={12} tickFormatter={val => `€${val / 1000}k`} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: isDark ? '#000' : '#fff', border: '1px solid #444', borderRadius: '8px' }}
                                    formatter={(value) => [`€${value.toLocaleString()}`, '']}
                                    labelFormatter={(year) => `Año ${year}`}
                                />
                                <Area type="monotone" dataKey="balance" stroke="#eab308" fillOpacity={1} fill="url(#colorBalance)" strokeWidth={3} />
                                <Area type="monotone" dataKey="invested" stroke="#3b82f6" fillOpacity={1} fill="url(#colorInvested)" strokeWidth={2} />
                                <Line type="monotone" dataKey="realValue" stroke="#ef4444" strokeDasharray="5 5" dot={false} strokeWidth={2} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>

                    <div className={`${cardClass} bg-gradient-to-r from-yellow-500/10 to-transparent flex items-center justify-between`}>
                        <div>
                            <h4 className="text-sm font-bold uppercase text-gray-500 tracking-widest">Saldo Neto Estimado (Tras Impuestos)</h4>
                            <p className="text-3xl font-black text-yellow-500">€{totals.netBalance?.toLocaleString() || 0}</p>
                        </div>
                        <div className="text-right">
                            <Landmark size={40} className="text-yellow-600/50" />
                        </div>
                    </div>

                    <div className={cardClass}>
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold flex items-center gap-2 text-gray-700 dark:text-gray-200">
                                <Table size={20} className="text-yellow-500" /> Desglose Anual
                            </h3>
                            <div className="flex gap-4">
                                <button
                                    onClick={() => {
                                        const headers = ['Año', 'Depositado', 'Interés Generado', 'Saldo Total', 'Valor Real (Inflación)'];
                                        const csvContent = [
                                            headers.join(','),
                                            ...data.map(row => [
                                                row.year,
                                                row.invested,
                                                (row.balance - row.invested),
                                                row.balance,
                                                row.realValue
                                            ].join(','))
                                        ].join('\n');

                                        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                                        const link = document.createElement('a');
                                        link.href = URL.createObjectURL(blob);
                                        link.download = 'interes_compuesto_bolsaia.csv';
                                        link.click();
                                    }}
                                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-bold flex items-center gap-2 transition-colors shadow-lg"
                                >
                                    <Table size={16} /> Excel / CSV
                                </button>
                                <button
                                    onClick={handleDownloadPDF}
                                    className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm font-bold flex items-center gap-2 transition-colors shadow-lg"
                                >
                                    <Calendar size={16} /> Descargar PDF
                                </button>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className={`text-xs uppercase ${isDark ? 'text-gray-400 bg-gray-800' : 'text-gray-500 bg-gray-100'}`}>
                                    <tr>
                                        <th className="px-6 py-3 rounded-l-lg">Año</th>
                                        <th className="px-6 py-3">Depositado</th>
                                        <th className="px-6 py-3">Interés Acum.</th>
                                        <th className="px-6 py-3">Saldo Total</th>
                                        <th className="px-6 py-3 rounded-r-lg">Valor Real</th>
                                    </tr>
                                </thead>
                                <tbody className={`divide-y ${isDark ? 'divide-gray-800 text-gray-300' : 'divide-gray-200 text-gray-700'}`}>
                                    {data.map((row) => (
                                        <tr key={row.year} className={`hover:${isDark ? 'bg-gray-800/50' : 'bg-gray-50'} transition-colors`}>
                                            <td className="px-6 py-4 font-bold">{row.year}</td>
                                            <td className="px-6 py-4 text-blue-500 font-medium">€{row.invested.toLocaleString()}</td>
                                            <td className="px-6 py-4 text-green-500 font-medium">+€{(row.balance - row.invested).toLocaleString()}</td>
                                            <td className="px-6 py-4 text-yellow-500 font-bold">€{row.balance.toLocaleString()}</td>
                                            <td className="px-6 py-4 text-red-400 opacity-75">€{row.realValue.toLocaleString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CompoundInterestCalculator;
