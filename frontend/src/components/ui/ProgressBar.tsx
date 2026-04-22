import { motion } from 'framer-motion';

interface Props {
  value: number;       // 0–100
  label?: string;
  color?: string;
  height?: string;
  showPercentage?: boolean;
}

export default function ProgressBar({
  value,
  label,
  color = 'bg-purple-500',
  height = 'h-4',
  showPercentage = true,
}: Props) {
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <div className="w-full">
      {(label || showPercentage) && (
        <div className="flex justify-between items-center mb-1">
          {label && <span className="text-sm font-bold text-white/80">{label}</span>}
          {showPercentage && (
            <span className="text-sm font-bold text-white">{clamped}%</span>
          )}
        </div>
      )}
      <div className={`w-full ${height} bg-white/20 rounded-full overflow-hidden`}>
        <motion.div
          className={`${height} ${color} rounded-full relative`}
          initial={{ width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          {/* Shimmer effect */}
          <div className="absolute inset-0 bg-white/20 rounded-full" />
        </motion.div>
      </div>
    </div>
  );
}
