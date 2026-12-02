import { render, screen } from '@testing-library/react';
import { ErrorBoundary } from '../../components/ErrorBoundary';

describe('ErrorBoundary', () => {
  it('renders children normally without error', () => {
    render(<ErrorBoundary><div>Test content</div></ErrorBoundary>);
    expect(screen.getByText('Test content')).toBeInTheDocument();
  });

  it('shows fallback UI when child throws', () => {
    const ThrowingComponent = () => {
      throw new Error('Test error');
    };

    render(<ErrorBoundary><ThrowingComponent /></ErrorBoundary>);

    expect(screen.getByText('Ops! Algo deu errado')).toBeInTheDocument();
    expect(screen.getByText('Recarregar aplicação')).toBeInTheDocument();
  });

  it('does not show fallback when no error occurs', () => {
    render(<ErrorBoundary><div>Test content</div></ErrorBoundary>);
    expect(screen.queryByText('Ops! Algo deu errado')).not.toBeInTheDocument();
    expect(screen.getByText('Test content')).toBeInTheDocument();
  });

  it('accepts custom fallback', () => {
    render(
      <ErrorBoundary fallback={<div>Custom fallback</div>}>
        <div>Should not render</div>
      </ErrorBoundary>
    );
    // Force throw by using a separate throwing component rendered inside
    const ThrowNow = () => { throw new Error('custom'); };
    render(
      <ErrorBoundary fallback={<div data-testid="custom-fb">Custom fallback</div>}>
        <ThrowNow />
      </ErrorBoundary>
    );
    expect(screen.getByTestId('custom-fb')).toBeInTheDocument();
  });
});
