export default function AdminFooter() {
  return (
    <footer className="flex flex-col items-center justify-between gap-2 border-t border-border bg-surface px-6 py-4 text-center text-xs text-text-secondary sm:flex-row">
      <p>© {new Date().getFullYear()} Tours in Nepal. All rights reserved.</p>
      <div className="flex items-center gap-4">
        <span className="flex items-center gap-1.5 font-medium text-brand-blue">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-blue" />
          System Online
        </span>
        <span>•</span>
        <span>Secured Laravel API Gateway</span>
      </div>
    </footer>
  );
}