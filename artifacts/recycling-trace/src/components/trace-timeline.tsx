import { Check, ChevronDown, Circle, MapPin, Scale, UserRound } from 'lucide-react';
import { useState } from 'react';
import type { RecyclingStage } from '@workspace/api-client-react';

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'short', day: 'numeric' }).format(date);
}

export function TraceTimeline({ stages }: { stages: RecyclingStage[] }) {
  const [openStage, setOpenStage] = useState<number | null>(stages.at(-1)?.stageNumber ?? null);
  return (
    <div className="relative mt-6">
      <div className="absolute bottom-7 left-[17px] top-7 w-px bg-[hsl(var(--secondary))]" aria-hidden="true" />
      <div className="space-y-6">
        {stages.map((stage, index) => (
          <article key={`${stage.batchNo}-${stage.stageNumber}`} className="relative flex gap-4 rise-in" style={{ animationDelay: `${index * 70}ms` }} data-testid={`stage-card-${stage.stageNumber}`}>
            <div className="relative z-10 mt-0.5 flex h-[35px] w-[35px] shrink-0 items-center justify-center rounded-full border-4 border-card bg-[hsl(var(--secondary))] text-[hsl(var(--primary))]">
              {index === stages.length - 1 ? <Check size={16} strokeWidth={3} /> : <span className="text-[11px] font-extrabold">{stage.stageNumber}</span>}
            </div>
            <div className="min-w-0 flex-1 rounded-[14px] border border-border bg-[hsl(var(--background)/.55)] p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <button className="flex min-w-0 flex-1 items-start justify-between gap-3 text-left" onClick={() => setOpenStage(openStage === stage.stageNumber ? null : stage.stageNumber)} aria-expanded={openStage === stage.stageNumber} data-testid={`button-stage-${stage.stageNumber}`}>
                <div className="min-w-0">
                  <p className="eyebrow">단계 {String(stage.stageNumber).padStart(2, '0')}</p>
                  <h3 className="mt-1 text-[16px] font-bold tracking-[-.03em]">{stage.stageName}</h3>
                </div>
                <span className="flex shrink-0 items-center gap-2"><time className="mono text-[11px] text-muted-foreground">{formatDate(stage.date)}</time><ChevronDown size={15} className={`transition-transform ${openStage === stage.stageNumber ? 'rotate-180' : ''}`} /></span>
                </button>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-4">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><MapPin size={13} /> <span className="truncate">{stage.location}</span></div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Scale size={13} /> <span>{stage.weightKg.toLocaleString('ko-KR')} kg</span></div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><UserRound size={13} /> <span className="truncate">{stage.operator}</span></div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><Circle size={11} /> <span className="mono truncate">{stage.batchNo}</span></div>
              </div>
              {openStage === stage.stageNumber && <div className="mt-3 border-t border-border pt-3 text-xs leading-5 text-muted-foreground"><p>{stage.note}</p><p className="mt-2 text-[11px] text-foreground/60">상태 · {stage.stageNumber === stages.length ? '최종 확인' : '기록 확인'}</p></div>}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}