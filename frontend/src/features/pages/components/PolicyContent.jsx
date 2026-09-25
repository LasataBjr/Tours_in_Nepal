export default function PolicyContent({ content }) {
    return (
        <article className="bg-zinc-950/60 border border-zinc-800/80 p-8 md:p-12 rounded-2xl shadow-2xl prose prose-invert prose-blue max-w-none">
            <div 
                dangerouslySetInnerHTML={{ __html: content }} 
            />
        </article>
    );
}