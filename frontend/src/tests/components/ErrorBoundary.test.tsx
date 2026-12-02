import { render, screen, fireEvent, waitFor } from '@testing-library/react';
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

  it('calls onReload when button is clicked', async () => {
    const handleReload = vi.fn();
    const reloadSpy = vi.spyOn(window, 'location', 'get').mockImplementation(() => ({
      ...window.location,
      reload: handleReload,
    } as unknown as Location));

    const ThrowingComponent = () => {
      throw new Error('Test error');
    };

    render(
      <ErrorBoundary onReload={handleReload}>
        <ThrowingComponent />
      </ErrorBoundary>
    );

    await waitFor(() => {
      expect(screen.getByText('Ops! Algo deu errado')).toBeInTheDocument();
    });

    const reloadBtn = screen.getByText('Recarregar aplicação');
    fireEvent.click(reloadBtn);
    expect(handleReload).toHaveBeenCalled();

    reloadSpy.mockRestore();
  });

  it('does not show fallback when no error occurs', () => {
    render(<ErrorBoundary><div>Test content</div></ErrorBoundary>);
    expect(screen.queryByText('Ops! Algo deu errado')).not.toBeInTheDocument();
  });
});
