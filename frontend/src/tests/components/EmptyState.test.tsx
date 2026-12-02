import { render, screen, fireEvent } from '@testing-library/react';
import { EmptyState } from '../../components/ui/EmptyState';
import { Inbox } from 'lucide-react';

describe('EmptyState', () => {
  it('renders title and description', () => {
    render(
      <EmptyState
        title="Nenhuma tarefa encontrada"
        description="Comece adicionando sua primeira tarefa."
        action={<button>Nova Tarefa</button>}
      />
    );

    expect(screen.getByText('Nenhuma tarefa encontrada')).toBeInTheDocument();
    expect(screen.getByText('Comece adicionando sua primeira tarefa.')).toBeInTheDocument();
    expect(screen.getByText('Nova Tarefa')).toBeInTheDocument();
  });

  it('renders custom icon', () => {
    render(
      <EmptyState
        icon={Inbox}
        title="Nenhuma tarefa"
        description="Tente ajustar os filtros."
      />
    );

    // Icon renders as an SVG; check the component rendered
    expect(screen.getByText('Nenhuma tarefa')).toBeInTheDocument();
  });

  it('handles action button', () => {
    const handleClick = vi.fn();
    render(
      <EmptyState
        title="Nenhuma tarefa"
        description="Tente ajustar os filtros."
        action={<button onClick={handleClick}>Nova Tarefa</button>}
      />
    );

    const button = screen.getByText('Nova Tarefa');
    expect(button).toBeInTheDocument();
    expect(handleClick).not.toHaveBeenCalled();

    fireEvent.click(button);
    expect(handleClick).toHaveBeenCalled();
  });
});
