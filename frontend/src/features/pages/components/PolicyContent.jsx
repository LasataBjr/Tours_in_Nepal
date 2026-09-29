export default function PolicyContent({ content }) {
  return (
    <article
      className="
        rounded-2xl border border-border bg-surface p-8 md:p-12
        [&_h2]:mb-4 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-deep-navy
        [&_h3]:mb-2 [&_h3]:mt-8 [&_h3]:border-b [&_h3]:border-border [&_h3]:pb-2 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-brand-blue [&_h3]:first:mt-0
        [&_p]:mb-4 [&_p]:text-sm [&_p]:leading-relaxed [&_p]:text-text-secondary
        [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5 [&_ul]:text-sm [&_ul]:text-text-secondary
        [&_li]:leading-relaxed
        [&_strong]:font-semibold [&_strong]:text-deep-navy
        [&_table]:my-4 [&_table]:w-full [&_table]:border-collapse [&_table]:text-xs
        [&_th]:border-b [&_th]:border-border [&_th]:bg-light-accent [&_th]:p-2.5 [&_th]:text-left [&_th]:font-semibold [&_th]:text-deep-navy
        [&_td]:border-b [&_td]:border-border [&_td]:p-2.5 [&_td]:text-text-secondary
      "
      dangerouslySetInnerHTML={{ __html: content }}
    />
  );
}