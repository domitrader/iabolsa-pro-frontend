import React from 'react';
import { ArrowLeft, ExternalLink } from 'lucide-react';

const GoogleSheetMigration = ({ theme, onBack }) => {
    const isDark = theme === 'dark';

    // ID de la hoja extraído de tu captura de pantalla
    const SHEET_ID = "1Mm3c-ojl0OH1l9UJ5ERZtQi--cj0Hnl8K7cJo_7B1Dw";
    const sheetUrl = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/edit?usp=sharing`;

    return (
        <div className={`flex flex-col h-full w-full ${isDark ? 'text-white' : 'text-gray-900'}`}>
            {/* Header Mínimo */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200/10 shrink-0">
                <div className="flex items-center">
                    <button
                        onClick={onBack}
                        className={`mr-4 p-2 rounded-full hover:bg-opacity-20 transition-colors ${isDark ? 'hover:bg-gray-200' : 'hover:bg-gray-800'}`}
                    >
                        <ArrowLeft size={24} />
                    </button>
                    <h1 className="text-xl font-bold flex items-center gap-2">
                        🚀 Migración Antygravity
                    </h1>
                </div>
                <a
                    href={sheetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm text-blue-500 hover:text-blue-400 font-medium"
                >
                    <ExternalLink size={16} /> Abrir en pestaña nueva
                </a>
            </div>

            {/* Google Sheet Embed */}
            <div className="flex-1 w-full bg-white relative">
                <iframe
                    src={`${sheetUrl}&rm=minimal`}
                    className="absolute inset-0 w-full h-full border-0"
                    title="Google Sheet de Migración"
                />
            </div>

            {/* Disclaimer inferior (opcional) */}
            <div className={`p-2 text-center text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'} shrink-0`}>
                Gestiona tu cartera directamente desde aquí. Recuerda usar el menú <strong>🚀 Antygravity</strong> para actualizar.
            </div>
        </div>
    );
};

export default GoogleSheetMigration;
