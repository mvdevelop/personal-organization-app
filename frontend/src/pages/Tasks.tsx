import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  useTasks,
  useCreateTask,
  useUpdateTask,
  useDeleteTask,
  useToggleTask,
} from '../hooks/useTasks';
import type { Task, CreateTaskInput, UpdateTaskInput, TaskFilter } from '../types/tasks';
import TaskCard from '../components/TaskCard';
import VirtualGrid from '../components/VirtualGrid';
import TaskModal from '../components/TaskModal';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { Plus, ClipboardList } from 'lucide-react';
import toast from 'react-hot-toast';

const Tasks: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  // Filtro agora é estado local + parâmetro da query (ARC-01)
  const [filter, setFilter] = useState<TaskFilter>('all');

  const { data: tasks = [], isPending: loading, error } = useTasks({ filter });
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const toggleTask = useToggleTask();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; taskId: string | null }>({ isOpen: false, taskId: null });

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditingTask(null)
      setIsModalOpen(true)
      searchParams.delete('new')
      setSearchParams(searchParams, { replace: true })
    }
  }, [searchParams, setSearchParams]);

  const openNewTask = () => {
    setEditingTask(null)
    setIsModalOpen(true)
  }

  useEffect(() => {
    if (error) {
      toast.error(error.message || 'Erro ao carregar tarefas');
    }
  }, [error]);

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      switch (filter) {
        case 'active':
          return !task.completed;
        case 'completed':
          return task.completed;
        default:
          return true;
      }
    });
  }, [tasks, filter]);

  const handleSaveTask = async (taskData: CreateTaskInput) => {
    setSaving(true);
    try {
      if (editingTask) {
        await updateTask.mutateAsync({ id: editingTask.id, data: taskData as UpdateTaskInput });
        toast.success('Tarefa atualizada!');
      } else {
        await createTask.mutateAsync(taskData);
        toast.success('Tarefa criada!');
      }
      setIsModalOpen(false);
      setEditingTask(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Não foi possível salvar a tarefa');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleTask = async (taskId: string) => {
    setSaving(true);
    try {
      await toggleTask.mutateAsync(taskId);
      toast.success('Tarefa concluída!');
    } catch {
      toast.error('Não foi possível atualizar a tarefa');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleDelete = (taskId: string) => {
    setDeletingId(taskId);
    setDeleteConfirm({ isOpen: true, taskId });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm.taskId) return;

    setSaving(true);
    try {
      await deleteTask.mutateAsync(deleteConfirm.taskId);
      toast.success('Tarefa removida!');
    } catch {
      toast.error('Não foi possível remover a tarefa');
    } finally {
      setSaving(false);
      setDeleteConfirm({ isOpen: false, taskId: null });
      setDeletingId(null);
    }
  };

  const cancelDelete = () => {
    setDeleteConfirm({ isOpen: false, taskId: null });
    setDeletingId(null);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <PageHeader
        title="Minhas Tarefas"
        subtitle="Organize o que você precisa mover hoje, em um só lugar."
        className="mb-6"
      >
        <div className="flex flex-wrap gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={openNewTask}
            disabled={saving}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Nova Tarefa
          </Button>

          <div className="flex items-center gap-1 ml-auto">
            <Button
              variant={filter === 'all' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setFilter('all')}
              disabled={saving}
            >
              Todas
            </Button>
            <Button
              variant={filter === 'active' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setFilter('active')}
              disabled={saving}
            >
              Ativas
            </Button>
            <Button
              variant={filter === 'completed' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setFilter('completed')}
              disabled={saving}
            >
              Concluídas
            </Button>
          </div>
        </div>
      </PageHeader>

      {loading && tasks.length === 0 ? (
        <LoadingSpinner size="lg" text="Carregando tarefas..." />
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800 dark:bg-red-900/20 dark:border-red-700 dark:text-red-200">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L10 10.586l2.293-2.293a1 1 0 11.414 1.414L11.414 12l2.293 2.293a1 1 0 01-1.414 1.414L10 13.414l2.293 2.293a1 1 0 01-1.414 1.414L8.586 12 6.293 9.707a1 1 0 01 1.414-1.414L9.414 10l2.293-2.293z" clipRule="evenodd" />
            </svg>
            <span>{error.message}</span>
          </div>
        </div>
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="Nenhuma tarefa encontrada"
          description={
            filter !== 'all'
              ? 'Tente ajustar o filtro selecionado.'
              : 'Comece adicionando sua primeira tarefa.'
          }
          action={
            <Button
              variant="primary"
              onClick={openNewTask}
              disabled={saving}
            >
              Nova Tarefa
            </Button>
          }
        />
      ) : (
        <VirtualGrid
          items={filteredTasks}
          keyFor={task => task.id}
          renderItem={task => (
            <TaskCard
              task={task}
              onToggle={handleToggleTask}
              onEdit={handleEdit}
              onDelete={handleDelete}
              deleting={deletingId === task.id}
            />
          )}
        />
      )}

      <TaskModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        editingTask={editingTask}
        saving={saving}
      />

      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        onClose={cancelDelete}
        title="Excluir Tarefa"
        message="Tem certeza que deseja excluir esta tarefa? Esta ação não pode ser desfeita."
        onConfirm={confirmDelete}
        confirmText="Excluir"
        cancelText="Cancelar"
      />
    </div>
  );
};

export default Tasks
