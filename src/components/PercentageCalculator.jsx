import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, ArrowLeft, ChevronDown, Delete, Plus, Minus, X, CornerDownLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const PercentageCalculator = () => {
    const navigate = useNavigate();

    // Mode: 'increase' (Aumento) or 'decrease' (Disminución)
    const [mode, setMode] = useState('increase');
    const [showModeMenu, setShowModeMenu] = useState(false);
    const [showSettings, setShowSettings] = useState(false);

    // Settings State
    const [settings, setSettings] = useState({
        decimals: 2,
        textSize: 11, // arbitrary scale relative to base
        keepScreenOn: true,
        rounding: 'abajo',
        decimalSeparator: 'coma', // 'punto' or 'coma'
        thousandsSeparator: true,
        separatorType: 'espacio'
    });

    // Fields: 'initial', 'percentage', 'change', 'final'
    const [values, setValues] = useState({
        initial: '',
        percentage: '',
        change: '',
        final: ''
    });

    const [activeField, setActiveField] = useState('initial');
    const [cursorPos, setCursorPos] = useState(0); // Cursor position index

    // Reset cursor to end when field changes
    useEffect(() => {
        setCursorPos(values[activeField] ? values[activeField].length : 0);
    }, [activeField]);

    // Recalculate when mode changes
    useEffect(() => {
        if (values.initial && values.percentage) {
            calculateValues(values, 'percentage');
        }
    }, [mode]);

    // Format value based on settings helper (visual only?)
    // For now we keep raw for editing.

    // Helper to insert char at cursor
    const insertAtCursor = (str, char, pos) => {
        const s = str || '';
        if (pos >= s.length) return s + char;
        return s.slice(0, pos) + char + s.slice(pos);
    };

    // Helper to remove char at cursor (backspace)
    const removeAtCursor = (str, pos) => {
        const s = str || '';
        if (pos <= 0) return s;
        return s.slice(0, pos - 1) + s.slice(pos);
    };

    // Handle Numpad Input
    const handleInput = (key) => {
        setValues(prev => {
            const currentVal = prev[activeField] || '';
            const currentCursor = cursorPos;

            if (key === 'AC') {
                setCursorPos(0);
                return { initial: '', percentage: '', change: '', final: '' };
            }

            if (key === 'backspace') {
                if (currentCursor === 0) return prev;
                const newVal = removeAtCursor(currentVal, currentCursor);
                const newValues = { ...prev, [activeField]: newVal };
                setCursorPos(Math.max(0, currentCursor - 1));
                calculateValues(newValues, activeField);
                return newValues;
            }

            if (key === 'enter') {
                // Move to next field
                const fields = ['initial', 'percentage', 'change', 'final'];
                const idx = fields.indexOf(activeField);
                const nextId = fields[(idx + 1) % fields.length];
                setActiveField(nextId);
                return prev;
            }

            if (key === 'left') {
                setCursorPos(Math.max(0, currentCursor - 1));
                return prev;
            }
            if (key === 'right') {
                setCursorPos(Math.min(currentVal.length, currentCursor + 1));
                return prev;
            }

            // Number input
            let char = key;
            if (key === ',') char = '.'; // Normalize for calc

            if (char === '.' && currentVal.includes('.')) return prev;

            const newVal = insertAtCursor(currentVal, char, currentCursor);
            const newValues = { ...prev, [activeField]: newVal };
            setCursorPos(currentCursor + 1);
            calculateValues(newValues, activeField);
            return newValues;
        });
    };

    // Calculation Logic
    const calculateValues = (vals, source) => {
        const i = parseFloat(vals.initial) || 0;
        const p = parseFloat(vals.percentage) || 0;
        const c = parseFloat(vals.change) || 0;
        const f = parseFloat(vals.final) || 0;

        const d = settings.decimals;

        if (source === 'initial') {
            if (vals.percentage) {
                const newChange = i * (p / 100);
                const newFinal = mode === 'increase' ? i + newChange : i - newChange;
                vals.change = newChange.toFixed(d).replace(/\.0+$/, '').replace(/\.$/, '');
                vals.final = newFinal.toFixed(d).replace(/\.0+$/, '').replace(/\.$/, '');
            } else if (vals.final) {
                const newChange = mode === 'increase' ? f - i : i - f;
                const newPercentage = (newChange / i) * 100;
                vals.change = Math.abs(newChange).toFixed(d).replace(/\.0+$/, '').replace(/\.$/, '');
                vals.percentage = Math.abs(newPercentage).toFixed(d).replace(/\.0+$/, '').replace(/\.$/, '');
            }
        } else if (source === 'percentage') {
            if (vals.initial) {
                const newChange = i * (p / 100);
                const newFinal = mode === 'increase' ? i + newChange : i - newChange;
                vals.change = newChange.toFixed(d).replace(/\.0+$/, '').replace(/\.$/, '');
                vals.final = newFinal.toFixed(d).replace(/\.0+$/, '').replace(/\.$/, '');
            } else if (vals.final) {
                // Adjust initial based on final and percentage
                const factor = mode === 'increase' ? (1 + p / 100) : (1 - p / 100);
                if (factor !== 0) {
                    const newInitial = f / factor;
                    const newChange = Math.abs(f - newInitial);
                    vals.initial = newInitial.toFixed(d).replace(/\.0+$/, '').replace(/\.$/, '');
                    vals.change = newChange.toFixed(d).replace(/\.0+$/, '').replace(/\.$/, '');
                }
            }
        } else if (source === 'change') {
            if (vals.initial) {
                const newFinal = mode === 'increase' ? i + c : i - c;
                const newPercentage = (c / i) * 100;
                vals.final = newFinal.toFixed(d).replace(/\.0+$/, '').replace(/\.$/, '');
                vals.percentage = newPercentage.toFixed(d).replace(/\.0+$/, '').replace(/\.$/, '');
            }
        } else if (source === 'final') {
            if (vals.initial) {
                const newChange = mode === 'increase' ? f - i : i - f;
                const newPercentage = (newChange / i) * 100;
                vals.change = Math.abs(newChange).toFixed(d).replace(/\.0+$/, '').replace(/\.$/, '');
                vals.percentage = Math.abs(newPercentage).toFixed(d).replace(/\.0+$/, '').replace(/\.$/, '');
            }
        }
    };

    const updateSetting = (key, val) => {
        setSettings(prev => ({ ...prev, [key]: val }));
    };

    // Components
    const KeyButton = ({ label, value, onClick, className = '' }) => (
        <button
            onClick={() => onClick(value)}
            className={`h-16 flex items-center justify-center text-3xl font-normal text-gray-700 active:bg-gray-200 transition-colors border-[0.5px] border-gray-100 ${className}`}
        >
            {label}
        </button>
    );

    const InputField = ({ id, label, value }) => {
        const sizeClass = settings.textSize > 15 ? 'text-4xl' : settings.textSize > 13 ? 'text-3xl' : 'text-2xl';
        const isActive = activeField === id;

        // Visual Cursor Logic
        let displayContent;
        if (isActive) {
            const v = value || '';
            const cPos = Math.min(cursorPos, v.length);
            const before = v.substring(0, cPos);
            const after = v.substring(cPos);
            displayContent = (
                <span className="relative">
                    {before}
                    <motion.span
                        animate={{ opacity: [1, 1, 0, 0] }}
                        transition={{ repeat: Infinity, duration: 1, times: [0, 0.5, 0.5, 1] }}
                        className="inline-block w-[2px] h-[1em] bg-blue-600 align-text-bottom absolute"
                        style={{ marginLeft: '-1px' }}
                    />
                    {after}
                    {!value && <span className="opacity-0">0</span>} {/* Placeholder for height */}
                </span>
            );
        } else {
            displayContent = value || <span className="text-gray-300"></span>;
        }

        return (
            <div
                onClick={() => setActiveField(id)}
                className={`relative flex flex-col justify-center h-full px-6 py-4 cursor-pointer transition-colors ${activeField === id ? 'bg-gray-50' : 'bg-[#f5f5f5]'}`}
            >
                {activeField === id && (
                    <div className="absolute left-0 top-4 bottom-4 w-1 bg-red-600 rounded-r"></div>
                )}
                <span className={`text-lg mb-1 text-gray-400`}>
                    {label}
                </span>
                <span className={`${sizeClass} font-normal ${value ? 'text-gray-600' : 'text-gray-400'} whitespace-pre flex items-center`}>
                    {displayContent}
                </span>
            </div>
        );
    };

    return (
        <div className="flex flex-col h-screen bg-white max-w-md mx-auto shadow-2xl overflow-hidden font-sans relative">
            {/* Header */}
            <div className="bg-[#b91c1c] text-white px-4 py-3 flex items-center justify-between shadow-md z-10 relative">
                <div className="flex items-center gap-2">
                    <button onClick={() => setShowSettings(true)} className="p-1 hover:bg-red-800 rounded">
                        <Menu size={24} />
                    </button>
                </div>

                <div className="relative">
                    <button
                        onClick={() => setShowModeMenu(!showModeMenu)}
                        className="flex items-center gap-2 font-medium text-xl focus:outline-none"
                    >
                        <span>{mode === 'increase' ? 'Aumento' : 'Disminución'}</span>
                        <ChevronDown size={20} className={`mt-1 opacity-80 transition-transform ${showModeMenu ? 'rotate-180' : ''}`} />
                    </button>

                    <AnimatePresence>
                        {showModeMenu && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 w-48 bg-white rounded-lg shadow-xl overflow-hidden text-gray-800 z-50 border border-gray-100"
                            >
                                <button
                                    onClick={() => { setMode('increase'); setShowModeMenu(false); }}
                                    className={`w-full text-left px-4 py-3 hover:bg-red-50 transition-colors flex items-center justify-between ${mode === 'increase' ? 'text-red-600 font-bold' : ''}`}
                                >
                                    Aumento
                                    {mode === 'increase' && <div className="w-2 h-2 rounded-full bg-red-600" />}
                                </button>
                                <div className="h-[1px] bg-gray-100" />
                                <button
                                    onClick={() => { setMode('decrease'); setShowModeMenu(false); }}
                                    className={`w-full text-left px-4 py-3 hover:bg-red-50 transition-colors flex items-center justify-between ${mode === 'decrease' ? 'text-red-600 font-bold' : ''}`}
                                >
                                    Disminución
                                    {mode === 'decrease' && <div className="w-2 h-2 rounded-full bg-red-600" />}
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <div className="w-8"></div>
            </div>

            {/* Display Area */}
            <div className="flex-1 flex flex-col relative">
                <div className="flex-1 border-b border-gray-300">
                    <InputField id="initial" label="valor inicial" value={values.initial} />
                </div>
                <div className="flex-1 border-b border-gray-300 flex">
                    <div className="flex-1 border-r border-[#b91c1c] relative">
                        <InputField id="percentage" label="porcentaje" value={values.percentage} />
                    </div>
                    <div className="flex-1 relative">
                        <InputField id="change" label="cambio" value={values.change} />
                    </div>
                </div>
                <div className="flex-1 border-b border-gray-300">
                    <InputField id="final" label="valor final" value={values.final} />
                </div>

                {/* Settings Overlay */}
                <AnimatePresence>
                    {showSettings && (
                        <motion.div
                            initial={{ x: '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '-100%' }}
                            transition={{ type: 'tween', duration: 0.3 }}
                            className="absolute inset-0 bg-white z-50 flex flex-col"
                        >
                            <div className="bg-gray-100 px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                                <h2 className="font-bold text-gray-700">Ajustes</h2>
                                <button onClick={() => setShowSettings(false)}>
                                    <X size={24} className="text-gray-500" />
                                </button>
                            </div>
                            <div className="flex-1 overflow-y-auto p-4 space-y-6">
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-700 font-medium">Cifras decimales</span>
                                    <div className="flex items-center gap-4">
                                        <button onClick={() => updateSetting('decimals', Math.max(0, settings.decimals - 1))}><Minus size={20} className="text-gray-500" /></button>
                                        <span className="text-xl font-bold w-6 text-center">{settings.decimals}</span>
                                        <button onClick={() => updateSetting('decimals', Math.min(10, settings.decimals + 1))}><Plus size={20} className="text-gray-500" /></button>
                                    </div>
                                </div>
                                <hr className="border-gray-100" />
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-700 font-medium">Tamaño del texto</span>
                                    <div className="flex items-center gap-4">
                                        <button onClick={() => updateSetting('textSize', Math.max(8, settings.textSize - 1))}><Minus size={20} className="text-gray-500" /></button>
                                        <span className="text-xl font-bold w-6 text-center">{settings.textSize}</span>
                                        <button onClick={() => updateSetting('textSize', Math.min(24, settings.textSize + 1))}><Plus size={20} className="text-gray-500" /></button>
                                    </div>
                                </div>
                                <hr className="border-gray-100" />
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-700 font-medium">Mantener la pantalla encendida</span>
                                    <div className={`w-12 h-6 rounded-full p-1 transition-colors ${settings.keepScreenOn ? 'bg-red-600' : 'bg-gray-300'}`} onClick={() => updateSetting('keepScreenOn', !settings.keepScreenOn)}>
                                        <div className={`w-4 h-4 rounded-full bg-white shadow-md transform transition-transform ${settings.keepScreenOn ? 'translate-x-6' : ''}`} />
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Numpad Area */}
            <div className="bg-[#fcfcfc]">
                <div className="grid grid-cols-4">
                    <KeyButton label="7" value="7" onClick={handleInput} />
                    <KeyButton label="8" value="8" onClick={handleInput} />
                    <KeyButton label="9" value="9" onClick={handleInput} />
                    <KeyButton label={<Delete size={24} strokeWidth={1.5} />} value="backspace" onClick={handleInput} />

                    <KeyButton label="4" value="4" onClick={handleInput} />
                    <KeyButton label="5" value="5" onClick={handleInput} />
                    <KeyButton label="6" value="6" onClick={handleInput} />
                    <KeyButton label="AC" value="AC" onClick={handleInput} className="text-gray-500 font-medium" />

                    <KeyButton label="1" value="1" onClick={handleInput} />
                    <KeyButton label="2" value="2" onClick={handleInput} />
                    <KeyButton label="3" value="3" onClick={handleInput} />
                    <button onClick={() => handleInput('enter')} className="row-span-2 flex items-center justify-center text-gray-500 border-[0.5px] border-gray-100 active:bg-gray-200">
                        <CornerDownLeft size={24} />
                    </button>

                    <KeyButton label="0" value="0" onClick={handleInput} />
                    <KeyButton label="," value="," onClick={handleInput} />

                    {/* Navigation Arrows (Cursor logic) */}
                    <button onClick={() => handleInput('left')} className="flex items-center justify-center text-gray-400 border-[0.5px] border-gray-100 active:bg-gray-200">
                        <ArrowLeft size={24} />
                    </button>
                    <button onClick={() => handleInput('right')} className="flex items-center justify-center text-gray-400 border-[0.5px] border-gray-100 active:bg-gray-200">
                        <ArrowLeft size={24} className="transform rotate-180" />
                    </button>
                </div>
            </div>

            <div className="h-4 bg-gray-100"></div>
        </div>
    );
};

export default PercentageCalculator;
