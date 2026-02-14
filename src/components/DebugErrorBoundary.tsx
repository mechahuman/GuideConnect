import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertTriangle } from "lucide-react";

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
    errorInfo: ErrorInfo | null;
}

class DebugErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
        error: null,
        errorInfo: null,
    };

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error, errorInfo: null };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error("Uncaught error:", error, errorInfo);
        this.setState({ error, errorInfo });
    }

    public render() {
        if (this.state.hasError) {
            return (
                <div className="p-6 max-w-2xl mx-auto mt-10 bg-destructive/10 border border-destructive rounded-xl">
                    <div className="flex items-center gap-3 mb-4 text-destructive">
                        <AlertTriangle className="h-8 w-8" />
                        <h2 className="text-xl font-bold">Something went wrong.</h2>
                    </div>
                    <p className="font-semibold text-lg mb-2">{this.state.error?.message}</p>
                    <pre className="bg-black/80 text-white p-4 rounded text-xs overflow-auto max-h-60 mt-4">
                        {this.state.error?.stack}
                    </pre>
                    <pre className="bg-muted p-4 rounded text-xs overflow-auto max-h-60 mt-4">
                        {this.state.errorInfo?.componentStack}
                    </pre>
                </div>
            );
        }

        return this.props.children;
    }
}

export default DebugErrorBoundary;
