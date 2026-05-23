type FeatureCardProps = {
  title: string;
  description: string;
};

export function FeatureCard({ title, description }: FeatureCardProps) {
  return (
    <article className="rounded-2xl border border-white/10 bg-slate-950/70 p-4 transition-transform duration-200 hover:-translate-y-1 hover:border-cyan-300/30">
      <h2 className="text-sm font-semibold uppercase tracking-[0.25em] text-cyan-200">{title}</h2>
      <p className="mt-3 text-sm leading-6 text-slate-300">{description}</p>
    </article>
  );
}
