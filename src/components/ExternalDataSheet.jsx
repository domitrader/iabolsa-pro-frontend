import React from 'react';
import { ArrowLeft, ExternalLink, Database, Maximize, Minimize } from 'lucide-react';

const ExternalDataSheet = ({ theme, onBack }) => {
    const isDark = theme === 'dark';
    const [isFullScreen, setIsFullScreen] = React.useState(false);
    const containerRef = React.useRef(null);

    // ID de la hoja proporcionada
    const SHEET_ID = "1AKVIRQguKpdao2FMiWNjR-h_04QyXjAmLoYrm8Xxcuk";
    const sheetUrl = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/edit`;

    React.useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullScreen(!!document.fullscreenElement);
        };

        document.addEventListener('fullscreenchange', handleFullscreenChange);
        return () => {
            document.removeEventListener('fullscreenchange', handleFullscreenChange);
        };
    }, []);

    const toggleFullScreen = async () => {
        try {
            if (!document.fullscreenElement) {
                await containerRef.current.requestFullscreen();
            } else {
                await document.exitFullscreen();
            }
        } catch (err) {
            console.error("Error toggling fullscreen:", err);
        }
    };

    return (
        <div
            ref={containerRef}
            className={`flex flex-col h-full w-full ${isDark ? 'text-white bg-gray-900' : 'text-gray-900 bg-white'}`}
        >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200/10 shrink-0">
                <div className="flex items-center">
                    <button
                        onClick={onBack}
                        className={`mr-4 p-2 rounded-full hover:bg-opacity-20 transition-colors ${isDark ? 'hover:bg-gray-200' : 'hover:bg-gray-800'}`}
                    >
                        <ArrowLeft size={24} />
                    </button>
                    <h1 className="text-xl font-bold flex items-center gap-2">
                        <Database className="text-blue-500" /> EL LOCO DEL DIVIDENDO
                    </h1>
                </div>
                <div className="flex items-center gap-4">
                    <button
                        onClick={toggleFullScreen}
                        className="flex items-center gap-2 text-sm text-blue-500 hover:text-blue-400 font-medium transition-colors"
                    >
                        {isFullScreen ? (
                            <>
                                <Minimize size={16} /> Salir
                            </>
                        ) : (
                            <>
                                <Maximize size={16} /> Pantalla Completa
                            </>
                        )}
                    </button>
                    <a
                        href={sheetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm text-blue-500 hover:text-blue-400 font-medium"
                    >
                        <ExternalLink size={16} /> Abrir en Google Sheets
                    </a>
                </div>
            </div>

            {/* Google Sheet Embed */}
            <div className="flex-1 w-full relative">
                <iframe
                    src={`${sheetUrl}?gid=0&rm=minimal`}
                    className="absolute inset-0 w-full h-full border-0"
                    title="Hoja de Datos Externa"
                />
            </div>
        </div>
    );
};

export default ExternalDataSheet;
