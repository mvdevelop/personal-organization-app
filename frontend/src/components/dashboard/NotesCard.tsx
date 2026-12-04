import React from 'react';
import { NotebookPen } from 'lucide-react';
import DashboardCard from '../ui/DashboardCard';
import type { DemoNote } from '../../data/dashboardDemo';

interface NotesCardProps {
  note: DemoNote
  total: number
  isDemo?: boolean
}

const NotesCard: React.FC<NotesCardProps> = ({ note, total, isDemo }) => {
  const subtitle = total === 0
    ? 'Nenhuma nota ainda'
    : `${total} ${total === 1 ? 'nota criada' : 'notas criadas'}`

  return (
    <DashboardCard
      eyebrow="Notas"
      title="Notas"
      description={subtitle}
      icon={<NotebookPen className="w-5 h-5" />}
      href="/notes"
      actionLabel="Abrir notas"
    >
      <div className="p-0">
        <div className="note-preview">
          <div className="note-preview-title">{note.title}</div>
          <div className="note-preview-meta">
            <span>{note.date}</span>
            <span aria-hidden="true">·</span>
            <span>{note.category}</span>
          </div>
          <p className="note-preview-text">{note.excerpt}</p>
        </div>

        {isDemo && (
          <p className="demo-note">Prévia ilustrativa — suas notas aparecem aqui.</p>
        )}

        <p className="dash-card-foot">
          Capture ideias importantes e encontre tudo em um só lugar.
        </p>
      </div>
    </DashboardCard>
  )
}

export default NotesCard
