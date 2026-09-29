export default function AdminFooter() {
  return (
    <footer className="bg-white border-t border-gray-200 py-4 px-6 text-center text-xs text-gray-500 flex flex-col sm:flex-row items-center justify-between gap-2">
      <p>© {new Date().getFullYear()} Tours in Nepal. All rights reserved.</p>
      <div className="flex items-center gap-4">
        <span className="text-emerald-600 font-medium">System Online</span>
        <span>•</span>
        <span>Secured Laravel API Gateway</span>
      </div>
    </footer>
  );
}