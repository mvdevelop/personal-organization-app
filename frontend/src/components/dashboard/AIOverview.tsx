import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, ArrowUpRight } from 'lucide-react';
import DashboardCard from '../ui/DashboardCard';

interface AIOverviewProps {
  attentionSignals: number;
  nextTaskTitle?: string | null;
}

const AIOverview: React.FC<AIOverviewProps> = ({ attentionSignals, nextTaskTitle }) => {
  const status = attentionSignals > 0 ? 'Requer atenção' : 'Tudo em ordem';

  return (
    <DashboardCard
      eyebrow="IA"
      title="Resumo com IA"
      description="Painel de decisão · Seu foco para hoje"
      icon={<Sparkles className="w-5 h-5" />}
      href={nextTaskTitle ? '/tasks' : undefined}
      actionLabel={nextTaskTitle ? 'Ver próxima ação' : 'Abrir tarefas'}
    >
      <div className="p-0">
        {/* Signals row */}
        <div className="flex items-center justify-between mb-4 p-3 rounded-lg bg-elevated">
          <div className="flex items-center gap-2">
            <span
              className={`inline-block w-2 h-2 rounded-full ${attentionSignals > 0 ? 'bg-warning animate-pulse' : 'bg-success'}`}
              aria-hidden="true"
            />
            <strong style={{ color: 'var(--sa-text)' }}>
              {attentionSignals} {attentionSignals === 1 ? 'sinal' : 'sinais'} de atenção
            </strong>
            <span style={{ color: 'var(--sa-text-3)', fontSize: '0.8rem' }}>· Uma boa hora para revisar sua rotina.</span>
          </div>
          <span
            className={`text-xs font-semibold px-2 py-1 rounded-md ${attentionSignals > 0 ? 'bg-warning/10 text-warning' : 'bg-success/10 text-success'}`}
          >
            {status}
          </span>
        </div>

        {/* Next action recommendation */}
        <div className="mb-3">
          <p className="text-sm font-semibold mb-1" style={{ color: 'var(--sa-text)' }}>Próxima ação recomendada</p>
          {nextTaskTitle ? (
            <p className="text-sm mb-3" style={{ color: 'var(--sa-text-2)' }}>
              Continue por onde parou: <strong style={{ color: 'var(--sa-accent)' }}>{nextTaskTitle}</strong>. Um passo curto já mantém o ritmo.
            </p>
          ) : (
            <p className="text-sm mb-3" style={{ color: 'var(--sa-text-2)' }}>
              Seu próximo passo aparece aqui quando houver uma tarefa. Por enquanto, aproveite para revisar suas metas.
            </p>
          )}
          <Link to="/tasks" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-hover transition-colors">
            {nextTaskTitle ? 'Continuar tarefa' : 'Explorar tarefas'}
            {nextTaskTitle ? <ArrowRight className="w-4 h-4" aria-hidden="true" /> : <ArrowUpRight className="w-4 h-4" aria-hidden="true" />}
          </Link>
        </div>
      </div>
    </DashboardCard>
  );
};

export default AIOverview;
