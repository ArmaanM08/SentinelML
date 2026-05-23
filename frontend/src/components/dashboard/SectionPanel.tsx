import type { ReactNode } from 'react';

type SectionPanelProps = {
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
};

export function SectionPanel({ eyebrow, title, description, action, children }: SectionPanelProps) {
  return (
    <section className="rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-[0_16px_70px_rgba(8,15,29,0.28)] backdrop-blur-xl sm:p-6">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <p className="text-[0.65rem] uppercase tracking-[0.45em] text-cyan-300/75">{eyebrow}</p>
          <h3 className="mt-2 text-2xl font-semibold text-white">{title}</h3>
          {description ? <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">{description}</p> : null}
        </div>
        {action ? <div className="flex shrink-0 flex-wrap gap-3">{action}</div> : null}
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}
