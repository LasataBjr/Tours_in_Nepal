import spinnerImage from '../../assets/images/spinner.png';

export default function Loading({ message = 'Loading content...', size = 'md' }) {
  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
  };

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <img
        src={spinnerImage}
        alt="Loading"
        className={`${sizeClasses[size] || sizeClasses.md} animate-spin mb-4 object-contain`}
      />
      <p className="text-text-secondary text-sm font-medium">{message}</p>
    </div>
  );
}