import { clsx } from 'clsx';

interface BadgeProps {
    severity: 'LOW' | 'MEDIUM' | 'HIGH';
    className?: string;
}

export function SeverityBadge({ severity, className }: BadgeProps) {
    return (
        <span
            className={clsx(
                'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wide',
                {
                    'badge-low': severity === 'LOW',
                    'badge-medium': severity === 'MEDIUM',
                    'badge-high': severity === 'HIGH',
                },
                className
            )}
        >
            {severity}
        </span>
    );
}

interface CategoryBadgeProps {
    category: 'security' | 'quality' | 'performance' | 'best_practice';
    className?: string;
}

export function CategoryBadge({ category, className }: CategoryBadgeProps) {
    const labels: Record<string, string> = {
        security: 'Security',
        quality: 'Quality',
        performance: 'Performance',
        best_practice: 'Best Practice',
    };

    const colors: Record<string, string> = {
        security: 'bg-red-500/10 text-red-400 border-red-500/30',
        quality: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
        performance: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
        best_practice: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    };

    return (
        <span
            className={clsx(
                'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border',
                colors[category],
                className
            )}
        >
            {labels[category]}
        </span>
    );
}

export default SeverityBadge;
