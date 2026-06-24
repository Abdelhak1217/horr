import React from 'react';

interface SkeletonProps {
    className?: string;
    variant?: 'rectangular' | 'circular' | 'text';
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '', variant = 'rectangular' }) => {
    const baseStyle = "animate-pulse bg-gray-200 dark:bg-slate-800";

    const variantStyles = {
        rectangular: "rounded-xl",
        circular: "rounded-full",
        text: "rounded h-4"
    };

    return (
        <div className={`${baseStyle} ${variantStyles[variant]} ${className}`} />
    );
};
