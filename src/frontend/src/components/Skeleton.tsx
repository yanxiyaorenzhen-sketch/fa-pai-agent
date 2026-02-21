/**
 * Skeleton Components - Loading placeholders for better UX
 * Improves perceived performance and user experience
 */

import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Base skeleton props
 */
export interface SkeletonProps {
  className?: string;
  animation?: 'pulse' | 'wave' | 'none';
  variant?: 'text' | 'circular' | 'rectangular';
}

/**
 * Animated skeleton placeholder
 */
export function Skeleton({
  className,
  animation = 'pulse',
  variant = 'text',
}: SkeletonProps) {
  const baseClasses = 'bg-gray-200 dark:bg-gray-700';
  
  const animationClasses = {
    pulse: 'animate-pulse',
    wave: 'animate-shimmer',
    none: '',
  };
  
  const variantClasses = {
    text: 'h-4 rounded',
    circular: 'rounded-full',
    rectangular: 'rounded-lg',
  };
  
  return (
    <div
      className={twMerge(
        clsx(
          baseClasses,
          animationClasses[animation],
          variantClasses[variant],
          className
        )
      )}
    />
  );
}

/**
 * Property card skeleton
 */
export function PropertyCardSkeleton() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
      {/* Image placeholder */}
      <Skeleton variant="rectangular" className="h-48 w-full mb-4" />
      
      {/* Title */}
      <Skeleton className="h-6 w-3/4 mb-2" />
      
      {/* Address */}
      <Skeleton className="h-4 w-full mb-1" />
      <Skeleton className="h-4 w-2/3 mb-4" />
      
      {/* Price */}
      <div className="flex justify-between items-center">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-6 w-20" />
      </div>
      
      {/* Tags */}
      <div className="flex gap-2 mt-4">
        <Skeleton className="h-6 w-16" variant="rectangular" />
        <Skeleton className="h-6 w-20" variant="rectangular" />
        <Skeleton className="h-6 w-14" variant="rectangular" />
      </div>
    </div>
  );
}

/**
 * Property detail skeleton
 */
export function PropertyDetailSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-4">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-2/3" />
      </div>
      
      {/* Image gallery */}
      <Skeleton variant="rectangular" className="h-80 w-full" />
      
      {/* Info grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-6 w-24" />
          </div>
        ))}
      </div>
      
      {/* Description */}
      <div className="space-y-2">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </div>
      
      {/* Analysis section */}
      <div className="space-y-4">
        <Skeleton className="h-7 w-40" />
        <Skeleton variant="rectangular" className="h-48 w-full" />
      </div>
    </div>
  );
}

/**
 * Analysis report skeleton
 */
export function AnalysisReportSkeleton() {
  return (
    <div className="space-y-6">
      {/* Title */}
      <Skeleton className="h-8 w-1/2" />
      
      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white dark:bg-gray-800 rounded-lg p-4">
            <Skeleton className="h-4 w-24 mb-2" />
            <Skeleton className="h-8 w-32" />
          </div>
        ))}
      </div>
      
      {/* Charts */}
      <Skeleton variant="rectangular" className="h-64 w-full" />
      
      {/* Risk analysis */}
      <div className="space-y-3">
        <Skeleton className="h-6 w-40" />
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center gap-4">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 flex-1" />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Chat message skeleton
 */
export function ChatMessageSkeleton({ isUser = false }: { isUser?: boolean }) {
  return (
    <div className={clsx('flex gap-3', isUser && 'flex-row-reverse')}>
      <Skeleton variant="circular" className="h-10 w-10" />
      <div className="space-y-2 max-w-[70%]">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-4 w-64" />
        <Skeleton className="h-4 w-40" />
      </div>
    </div>
  );
}

/**
 * Table skeleton
 */
export function TableSkeleton({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="space-y-2">
      {/* Header */}
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
        {[...Array(cols)].map((_, i) => (
          <Skeleton key={i} className="h-5 w-full" />
        ))}
      </div>
      
      {/* Rows */}
      {[...Array(rows)].map((_, rowIndex) => (
        <div
          key={rowIndex}
          className="grid gap-2"
          style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
        >
          {[...Array(cols)].map((_, colIndex) => (
            <Skeleton key={colIndex} className="h-4 w-full" />
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * Dashboard skeleton
 */
export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white dark:bg-gray-800 rounded-lg p-4">
            <Skeleton className="h-4 w-20 mb-2" />
            <Skeleton className="h-8 w-24" />
          </div>
        ))}
      </div>
      
      {/* Main content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="lg:col-span-2">
          <Skeleton variant="rectangular" className="h-80 w-full" />
        </div>
        
        {/* Recent items */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
          <Skeleton className="h-6 w-32 mb-4" />
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center gap-3 mb-3">
              <Skeleton variant="circular" className="h-8 w-8" />
              <div className="flex-1">
                <Skeleton className="h-4 w-24 mb-1" />
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Loading overlay component
 */
export function LoadingOverlay({ message = '加载中...' }: { message?: string }) {
  return (
    <div className="fixed inset-0 bg-black/20 dark:bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-xl flex items-center gap-4">
        <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full" />
        <span className="text-gray-700 dark:text-gray-200">{message}</span>
      </div>
    </div>
  );
}

/**
 * Page loading skeleton
 */
export function PageSkeleton() {
  return (
    <div className="animate-pulse">
      {/* Header */}
      <div className="h-16 bg-gray-100 dark:bg-gray-800 mb-6" />
      
      {/* Content */}
      <div className="container mx-auto px-4 space-y-6">
        <DashboardSkeleton />
      </div>
    </div>
  );
}

export default {
  Skeleton,
  PropertyCardSkeleton,
  PropertyDetailSkeleton,
  AnalysisReportSkeleton,
  ChatMessageSkeleton,
  TableSkeleton,
  DashboardSkeleton,
  LoadingOverlay,
  PageSkeleton,
};
