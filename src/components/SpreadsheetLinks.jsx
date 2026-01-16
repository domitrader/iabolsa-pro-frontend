import React, { useState } from 'react';
import { ArrowLeft, ExternalLink, Database, FileSpreadsheet, Link as LinkIcon } from 'lucide-react';

const SpreadsheetLinks = ({ theme, onBack }) => {
    const isDark = theme === 'dark';
    const [activeSheet, setActiveSheet] = useState(null);

    const sheets = [
        {
            id: 'antygravity',
            title: 'MI HOJA',
            sheetId: '1Mm3c-ojl0OH1l9UJ5ERZtQi--cJ0Hnl8K7cJo_7B1Dw',
            icon: <FileSpreadsheet className="text-green-500" size={24} />,
            description: 'Gestión de cartera y migración.'
        },
        {
            id: 'loco',
            title: 'El Loco del Dividendo',
            sheetId: '1AKVIRQguKpdao2FMiWNjR-h_04QyXjAmLoYrm8Xxcuk', // ID from previous ExternalData page
            icon: <Database className="text-blue-500" size={24} />,
            description: 'Datos externos y referencias.'
        },
        {
            id: 'millon',
            title: 'MI PRIMER MILLÓN',
            sheetId: '1XG5uvDVxrVaRsBZ0jOlor2R7UomPO4ufOr0Ck9p0QtY',
            icon: <Database className="text-purple-500" size={24} />,
            description: 'Seguimiento de objetivo financiero.'
        },
        {
            id: 'fondo',
            title: 'CUÁNTO PONER EN UN FONDO',
            sheetId: '1FaCCl0076Eq1XclcmcoRI5pBtL_EM6zjM6WtvypgF18',
            icon: <Database className="text-pink-500" size={24} />,
            description: 'Cálculo optimizado de aportaciones.'
        }
    ];

    const currentSheet = sheets.find(s => s.id === activeSheet);

    return (
        <div className={`flex flex-col h-full w-full ${isDark ? 'text-white' : 'text-gray-900'}`}>
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200/10 shrink-0">
                <div className="flex items-center gap-4">
                    <button
                        onClick={onBack}
                        className={`p-2 rounded-full hover:bg-opacity-20 transition-colors ${isDark ? 'hover:bg-gray-200' : 'hover:bg-gray-800'}`}
                    >
                        <ArrowLeft size={24} />
                    </button>
                    <h1 className="text-xl font-bold flex items-center gap-2">
                        <LinkIcon className="text-yellow-500" /> Vínculos de Hojas de Cálculo
                    </h1>
                </div>
                {activeSheet && (
                    <button
                        onClick={() => setActiveSheet(null)}
                        className={`text-sm px-3 py-1 rounded transition-colors ${isDark ? 'bg-gray-800 hover:bg-gray-700' : 'bg-gray-200 hover:bg-gray-300'}`}
                    >
                        Volver a la lista
                    </button>
                )}
            </div>

            {/* Content */}
            <div className="flex-1 w-full bg-inherit relative overflow-hidden flex flex-col">
                {!activeSheet ? (
                    // DASHBOARD DE SELECCIÓN
                    <div className="flex-1 p-8 overflow-y-auto">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
                            {sheets.map((sheet) => (
                                <button
                                    key={sheet.id}
                                    onClick={() => setActiveSheet(sheet.id)}
                                    className={`flex flex-col items-center p-8 rounded-xl border-2 transition-all transform hover:scale-105 ${isDark
                                        ? 'bg-gray-800 border-gray-700 hover:border-yellow-500/50'
                                        : 'bg-white border-gray-200 hover:border-yellow-500/50'
                                        } shadow-lg group text-center`}
                                >
                                    <div className="mb-4 p-4 rounded-full bg-opacity-10 bg-gray-500 group-hover:bg-yellow-500/20 transition-colors">
                                        {sheet.icon}
                                    </div>
                                    <h3 className="text-xl font-bold mb-2">{sheet.title}</h3>
                                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                                        {sheet.description}
                                    </p>
                                    <div className="mt-6 text-yellow-600 font-medium flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        Abrir Hoja <ExternalLink size={16} />
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    // VISTA DE IFRAME
                    <div className="flex-1 w-full h-full relative flex flex-col">
                        <div className={`py-2 px-4 text-xs text-center flex justify-between items-center ${isDark ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-600'}`}>
                            <span>Viendo: <strong>{currentSheet.title}</strong></span>
                            <a
                                href={`https://docs.google.com/spreadsheets/d/${currentSheet.sheetId}/edit`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 hover:text-blue-500"
                            >
                                <ExternalLink size={12} /> Abrir en pestaña nueva
                            </a>
                        </div>
                        <iframe
                            src={`https://docs.google.com/spreadsheets/d/${currentSheet.sheetId}/edit`}
                            className="flex-1 w-full border-0"
                            title={currentSheet.title}
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

export default SpreadsheetLinks;
