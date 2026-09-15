export default function ErrorMessage({ title = 'Something went wrong', message, onRetry }) {
  return (
    <div className="bg-surface border border-border rounded-xl p-6 text-center max-w-md mx-auto my-8 shadow-sm">
      <div className="text-error font-semibold text-base mb-1">{title}</div>
      {message && <p className="text-text-secondary text-sm mb-4">{message}</p>}
      {onRetry && (
        <button
          onClick={onRetry}
          className="text-xs bg-light-accent text-primary-btn px-4 py-2 rounded-md font-medium hover:bg-border transition"
        >
          Try again
        </button>
      )}
    </div>
  );
}