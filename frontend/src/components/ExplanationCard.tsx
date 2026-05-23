type ExplanationCardProps = {
  title: string;
  text: string;
  tone?: 'default' | 'positive' | 'negative';
};

const toneClasses = {
  default: 'border-white/10 bg-slate-950/70 text-slate-100',
  positive: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-100',
  negative: 'border-rose-400/20 bg-rose-400/10 text-rose-100',
};

export function ExplanationCard({ title, text, tone = 'default' }: ExplanationCardProps) {
  return (
    <article className={`rounded-2xl border p-4 ${toneClasses[tone]}`}>
      <p className="text-xs uppercase tracking-[0.3em] text-white/60">{title}</p>
      <p className="mt-3 text-sm leading-6">{text}</p>
    </article>
  );
}
