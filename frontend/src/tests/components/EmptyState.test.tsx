import { render, screen } from '@testing-library/react';
import { EmptyState } from '../../components/ui/EmptyState';
import { Inbox } from 'lucide-react';
import { FiTrash2 } from 'lucide-react';

describe('EmptyState', () => {
  it('renders title and description', () => {
    render(
      <EmptyState
        title="Nenhuma tarefa encontrada"
        description="Comece adicionando sua primeira tarefa."
        action={React.createElement('button', null, 'Nova Tarefa')}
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

    expect(screen.getByRole('img', { name: 'Inbox' })).toBeInTheDocument();
  });

  it('handles action button', () => {
    const handleClick = jest.fn();
    render(
      <EmptyState
        title="Nenhuma tarefa"
        description="Tente ajustar os filtros."
        action={React.createElement('button', { onClick: handleClick }, 'Nova Tarefa')}
      />
    );

    const button = screen.getByText('Nova Tarefa');
    expect(button).toBeInTheDocument();
    expect(handleClick).not.toHaveBeenCalled();

    fireEvent.click(button);
    expect(handleClick).toHaveBeenCalled();
  });