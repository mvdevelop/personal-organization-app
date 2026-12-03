import React from 'react';
import { GraduationCap } from 'lucide-react';
import DashboardCard from '../ui/DashboardCard';

interface StudiesCardProps {
  subjects: number;
  sessions: number;
  hours: number;
  isDemo?: boolean;
}

const StudiesCard: React.FC<StudiesCardProps> = ({ subjects, sessions, hours, isDemo }) => (
  <DashboardCard
    eyebrow="Progresso"
    title="Estudos"
    icon={<GraduationCap className="w-5 h-5" />}
    href="/studies"
    actionLabel="Ver estudos"
  >
    <div className="p-0">
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="text-center p-3 rounded-lg bg-elevated">
          <strong className="block text-xl font-display" style={{ color: 'var(--sa-accent)' }}>{subjects}</strong>
          <span className="text-xs" style={{ color: 'var(--sa-text-3)' }}>matérias</span>
        </div>
        <div className="text-center p-3 rounded-lg bg-elevated">
          <strong className="block text-xl font-display" style={{ color: 'var(--sa-success)' }}>{sessions}</strong>
          <span className="text-xs" style={{ color: 'var(--sa-text-3)' }}>sessões</span>
        </div>
        <div className="text-center p-3 rounded-lg bg-elevated">
          <strong className="block text-xl font-display" style={{ color: 'var(--sa-warning)' }}>{hours}h</strong>
          <span className="text-xs" style={{ color: 'var(--sa-text-3)' }}>na semana</span>
        </div>
      </div>

      <p style={{ color: 'var(--sa-text-3)', fontSize: '0.8rem', margin: 0 }}>
        {subjects === 0 ? 'Comece a organizar seus estudos' : 'Sua rotina de aprendizado está ativa'}
      </p>

      {isDemo && (
        <p className="mt-3 text-xs italic" style={{ color: 'var(--sa-text-3)' }}>
          Exemplos ilustrativos — crie uma matéria para ver seus dados reais.
        </p>
      )}
    </div>
  </DashboardCard>
);

export default StudiesCard;
