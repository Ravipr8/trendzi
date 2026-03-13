/**
 * AdPlaceholder Component
 * Placeholder for displaying advertisements
 * Can be customized with different sizes and positions
 * 
 * Props:
 * - position: 'header', 'sidebar', 'content', 'footer'
 * - size: 'small', 'medium', 'large'
 */
const AdPlaceholder = ({ position = 'content', size = 'medium' }) => {
  // Size configurations
  const sizeClasses = {
    small: 'h-32',
    medium: 'h-48',
    large: 'h-64',
  };

  // Position-based styling hints
  const positionLabels = {
    header: 'Top Banner',
    sidebar: 'Sidebar Ad',
    content: 'In-Content',
    footer: 'Footer Ad',
  };

  return (
    <div 
      className={`${sizeClasses[size]} bg-gray-100 rounded-xl flex items-center justify-center border-2 border-dashed border-gray-300 my-4`}
    >
      <div className="text-center p-4">
        <div className="text-3xl mb-2">📢</div>
        <p className="text-gray-500 font-medium">
          {positionLabels[position]} Advertisement
        </p>
        <p className="text-gray-400 text-sm mt-1">
          Place your ad code here
        </p>
      </div>
    </div>
  );
};

export default AdPlaceholder;

