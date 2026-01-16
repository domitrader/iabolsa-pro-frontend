import React from 'react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        this.setState({
            error: error,
            errorInfo: errorInfo
        });
        console.error("Uncaught error:", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="fixed inset-0 bg-red-900 text-white p-8 overflow-auto z-[9999] font-mono text-sm">
                    <h1 className="text-2xl font-bold mb-4">Something went wrong.</h1>
                    <div className="bg-black/50 p-4 rounded mb-4 border border-red-700">
                        <p className="text-red-300 font-bold mb-2">{this.state.error && this.state.error.toString()}</p>
                        <pre className="whitespace-pre-wrap text-gray-400">
                            {this.state.errorInfo && this.state.errorInfo.componentStack}
                        </pre>
                    </div>
                    <button
                        onClick={() => window.location.reload()}
                        className="px-4 py-2 bg-white text-red-900 font-bold rounded hover:bg-gray-200"
                    >
                        Reload Page
                    </button>
                    <a href="/" className="ml-4 underline text-gray-300">Go to Home</a>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
