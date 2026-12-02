import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false, error: null };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  private handleReload = (): void => {
    window.location.reload();
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            background: 'var(--sa-bg)',
            color: 'var(--sa-text)',
            fontFamily: 'var(--font-body)',
          }}
        >
          <div
            style={{
              maxWidth: '480px',
              textAlign: 'center',
              padding: '32px',
              background: 'var(--sa-surface)',
              borderRadius: '16px',
              border: '1px solid var(--sa-border)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
            }}
          >
            <svg
              width="64"
              height="64"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              style={{ margin: '0 auto 16px', color: 'var(--sa-danger)' }}
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="15" y1="9" x2="9" y2="15" />
              <line x1="9" y1="9" x2="15" y2="15" />
            </svg>

            <h1 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '8px', color: 'var(--sa-text)' }}>
              Ops! Algo deu errado
            </h1>

            <p style={{ color: 'var(--sa-text-muted)', marginBottom: '24px', lineHeight: 1.6 }}>
              Encontramos um erro inesperado. A equipe já foi notificada.
            </p>

            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details
                style={{
                  textAlign: 'left',
                  marginBottom: '24px',
                  padding: '12px',
                  background: 'var(--sa-bg)',
                  borderRadius: '8px',
                  fontSize: '0.75rem',
                  color: 'var(--sa-text-muted)',
                }}
              >
                <summary style={{ cursor: 'pointer', fontWeight: 500, marginBottom: '8px' }}>
                  Detalhes técnicos (desenvolvimento)
                </summary>
                <pre style={{ overflow: 'auto', whiteSpace: 'pre-wrap' }}>
                  {this.state.error.message}
                  {this.state.error.stack}
                </pre>
              </details>
            )}

            <button
              onClick={this.handleReload}
              style={{
                padding: '12px 24px',
                background: 'var(--sa-primary)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '1rem',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'background 0.2s',
              }}
              onMouseOver={(e) => (e.currentTarget.style.background = 'var(--sa-primary-hover)')}
              onMouseOut={(e) => (e.currentTarget.style.background = 'var(--sa-primary)')}
            >
              Recarregar aplicação
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;