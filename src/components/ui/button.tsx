import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D4FF]/60 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.99]',
  {
    variants: {
      variant: {
        default:
          'bg-[#00D4FF] text-[#07111F] font-semibold hover:bg-[#33DDFF] shadow-[0_0_16px_rgba(0,212,255,0.22)]',
        primaryBlue:
          'bg-[#3B82F6] text-white hover:bg-blue-500 shadow-sm',
        danger:
          'bg-[#EF4444] text-white hover:bg-red-500 shadow-[0_0_14px_rgba(239,68,68,0.25)]',
        outline:
          'border border-[#2B4266] bg-[#111C2E] text-slate-200 hover:bg-[#1B2B45] hover:border-[#3B5B8C]',
        ghost: 'text-slate-300 hover:bg-[#1B2B45] hover:text-white',
        subtle:
          'bg-[#162338] text-slate-200 border border-[#1F314D] hover:bg-[#1B2B45]',
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'h-8 px-3 text-xs',
        lg: 'h-11 px-6 text-sm',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  ),
);
Button.displayName = 'Button';
