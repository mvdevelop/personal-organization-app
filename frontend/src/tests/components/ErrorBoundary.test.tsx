import { render, screen, fireEvent } from '@testing-library/react';
import { ErrorBoundary } from '../../components/ErrorBoundary';
import { App } from '../../App';
import { act } from 'react-dom/test-utils';

describe('ErrorBoundary', () => {
  it('renders children normally without error', () => {
    render(<ErrorBoundary><div>Test content</div></ErrorBoundary>);
    expect(screen.getByText('Test content')).toBeInTheDocument();
  });

  it('shows fallback UI when child throws', () => {
    // Create a component that throws
    const ThrowingComponent = () => {
      throw new Error('Test error');
      return null;
    };

    render(<ErrorBoundary><ThrowingComponent /></ErrorBoundary>);

    expect(screen.getByText('Ops! Algo deu errado')).toBeInTheDocument();
    expect(screen.getByText('Recarregar aplicação')).toBeInTheDocument();
  });

  it('calls onReload when button is clicked', () => {
    const handleReload = jest.fn();
    render(
      <ErrorBoundary onReload={handleReload}>
        <div>Test content</div>
      </ErrorBoundary>
    );

    // Trigger error
    const throwingDiv = screen.queryByText('Test content');
    act(() => {
      throw new Error('Test error');
    });

    // Click reload button
    const reloadBtn = screen.getByText('Recarregar aplicação');
    act(() => {
      fireEvent.click(reloadBtn);
    });

    expect(handleReload).toHaveBeenCalled();
  });

  it('does not show fallback when no error occurs', () => {
    render(<ErrorBoundary><div>Test content</div></ErrorBoundary>);
    expect(screen.queryByText('Ops! Algo deu errado')).not.toBeInTheDocument();
  });
});