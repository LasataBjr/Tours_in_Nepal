export default function Button({
  children,
  variant = 'primary',
  type = 'button',
  onClick,
  disabled = false,
  className = '',
}) {
  const baseStyles = 'px-5 py-2.5 rounded-lg font-medium transition duration-200 focus:outline-none focus:ring-2 focus:ring-brand-blue/50 disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variants = {
    primary: 'bg-primary-btn hover:bg-btn-hover text-white shadow-sm',
    secondary: 'bg-surface border border-border text-text-primary hover:bg-page-bg',
    outline: 'border border-brand-blue text-brand-blue hover:bg-light-accent',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variants[variant] || variants.primary} ${className}`}
    >
      {children}
    </button>
  );
}