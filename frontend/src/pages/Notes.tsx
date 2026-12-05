import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  useNotes,
  useCreateNote,
  useUpdateNote,
  useDeleteNote,
} from '../hooks/useNotes';
import type { Note, CreateNoteInput, UpdateNoteInput } from '../types/notes';
import NoteModal from '../components/NoteModal';
import { ApiClientError } from '../services/api';
import { useCallback } from 'react';

function getErrorMessage(error: unknown): string {
  return error instanceof ApiClientError || error instanceof Error ? error.message : 'Não foi possível salvar a nota'
}
import NoteCard from '../components/NoteCard';
import PageHeader from '../components/ui/PageHeader';
import { SearchInput } from '../components/ui/SearchInput';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { StickyNote, Plus } from 'lucide-react';
import toast from 'react-hot-toast';

const Notes: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: notes = [], isPending: loading, error } = useNotes();
  const createNote = useCreateNote();
  const updateNote = useUpdateNote();
  const deleteNote = useDeleteNote();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditingNote(null)
      setIsModalOpen(true)
      searchParams.delete('new')
      setSearchParams(searchParams, { replace: true })
    }
  }, [searchParams, setSearchParams]);

  const openNewNote = () => {
    setEditingNote(null)
    setIsModalOpen(true)
  }

  const handleSave = useCallback(async (data: CreateNoteInput) => {
    setSaving(true)
    try {
      if (editingNote) {
        await updateNote.mutateAsync({ id: editingNote.id, data: data as UpdateNoteInput })
        toast.success('Nota atualizada!')
      } else {
        await createNote.mutateAsync(data)
        toast.success('Nota criada!')
      }
      setIsModalOpen(false)
      setEditingNote(null)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }, [editingNote, createNote, updateNote]);

  useEffect(() => {
    if (error) {
      toast.error(error.message || 'Erro ao carregar notas');
    }
  }, [error]);

  const handleEdit = (note: Note) => {
    setEditingNote(note)
    setIsModalOpen(true)
  };

  const handleDelete = (id: string) => {
    toast(
      t => (
        <div className="flex items-start gap-3">
          <div className="text-xl" role="img" aria-label="pergunta">❓</div>
          <div>
            <strong>Excluir nota?</strong>
            <p>Essa ação não pode ser desfeita.</p>
          </div>
          <div className="flex gap-2 ml-auto shrink-0">
            <button
              className="px-3 py-1 rounded bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-sm font-medium"
              onClick={() => toast.dismiss(t.id)}
            >
              Cancelar
            </button>
            <button
              className="px-3 py-1 rounded bg-red-500 hover:bg-red-600 text-white text-sm font-medium"
              onClick={async () => {
                try {
                  await deleteNote.mutateAsync(id);
                  toast.success('Nota removida!');
                } catch {
                  toast.error('Não foi possível remover a nota.');
                } finally {
                  toast.dismiss(t.id);
                }
              }}
            >
              Excluir
            </button>
          </div>
        </div>
      ),
      { duration: Infinity },
    );
  };

  if (loading && notes.length === 0) {
    return <LoadingSpinner size="lg" text="Carregando notas..." />;
  }

  if (error) {
    return <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800 dark:bg-red-900/20 dark:border-red-700 dark:text-red-200">
      <div className="flex items-center gap-2">
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L10 10.586l2.293-2.293a1 1 0 11.414-.414L11.414 12l2.293 2.293a1 1 0 11-1.414 1.414L10 13.414l-1.414 1.414a1 1 0 11-1.414-1.414L8.586 12 6.293 9.707a1 1 0 11 1.414-1.414L9.414 10l1.293-1.293z" clipRule="evenodd" />
        </svg>
        <span>{error instanceof Error ? error.message : 'Erro ao carregar notas'}</span>
      </div>
    </div>
  }

  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader
        title="Minhas Notas"
        subtitle="Ideias, referências e pensamentos soltos — guardados para depois."
        className="mb-6"
      >
        <div className="flex flex-wrap gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={openNewNote}
            disabled={saving}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Nova Nota
          </Button>

          <SearchInput
            value=""
            onChange={() => {}}
            placeholder="Buscar notas..."
          />
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {notes.map(note => (
          <NoteCard
            key={note.id}
            note={note}
            onEdit={handleEdit}
            onDelete={() => handleDelete(note.id)}
          />
        ))}
      </div>

      {notes.length === 0 ? (
        <EmptyState
          icon={StickyNote}
          title="Nenhuma nota ainda"
          description="Capture ideias importantes e encontre tudo em um só lugar."
          action={
            <Button
              variant="primary"
              onClick={openNewNote}
              disabled={saving}
            >
              Nova Nota
            </Button>
          }
        />
      ) : null}

      <NoteModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        editingNote={editingNote}
      />

      <ConfirmDialog
        isOpen={false}
        onClose={() => {}}
        title="Excluir Nota"
        message="Tem certeza que deseja excluir esta nota?"
        onConfirm={() => toast.success('Nota removida!')}
        cancelText="Cancelar"
      />
    </div>
  );
};

export default Notes
