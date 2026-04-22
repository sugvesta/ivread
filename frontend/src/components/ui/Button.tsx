import { motion } from 'framer-motion';
import type { ReactNode, ButtonHTMLAttributes } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'success' | 'danger' | 'ghost' | 'yellow';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  children: ReactNode;
  icon?: string;
  fullWidth?: boolean;
}

const variants = {
  primary: 'bg-purple-600 hover:bg-purple-700 text-white shadow-purple-900/30',
  success: 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-900/30',
  danger:  'bg-red-500   hover:bg-red-600   text-white shadow-red-900/30',
  ghost:   'bg-white/15  hover:bg-white/25  text-white shadow-black/10',
  yellow:  'bg-yellow-400 hover:bg-yellow-500 text-gray-900 shadow-yellow-900/30',
};

const sizes = {
  sm:  'text-sm  py-2   px-4  gap-1',
  md:  'text-base py-3  px-6  gap-2',
  lg:  'text-lg  py-4   px-8  gap-2',
  xl:  'text-xl  py-5   px-10 gap-3',
};

export default function Button({
  variant = 'primary',
  size = 'md',
  children,
  icon,
  fullWidth,
  className = '',
  disabled,
  ...rest
}: Props) {
  return (
    <motion.button
      whileHover={disabled ? {} : { scale: 1.03 }}
      whileTap={disabled ? {} : { scale: 0.96 }}
      disabled={disabled}
      className={`
        inline-flex items-center justify-center font-bold rounded-full
        shadow-lg transition-colors duration-150 select-none tap-highlight-none
        ${variants[variant]}
        ${sizes[size]}
        ${fullWidth ? 'w-full' : ''}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
      {...(rest as any)}
    >
      {icon && <span className="leading-none">{icon}</span>}
      {children}
    </motion.button>
  );
}
