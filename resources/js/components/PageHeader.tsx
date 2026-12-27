import type { ReactNode } from 'react';

import { IconChevronRight } from '@/components/Icons';

interface PageHeaderProps {
    breadcrumbs: string[];
    title: string;
    subtitle?: string;
    action?: ReactNode;
}

export default function PageHeader({ breadcrumbs, title, subtitle, action }: PageHeaderProps) {
    return (
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1">
                <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-[13px] text-[#78756C]">
                    {breadcrumbs.map((item, index) => (
                        <span key={`${item}-${index}`} className="inline-flex items-center gap-1">
                            {index > 0 && <IconChevronRight className="h-3.5 w-3.5 text-[#A8A49A]" />}
                            <span className={index === breadcrumbs.length - 1 ? 'text-[#57544D]' : ''}>{item}</span>
                        </span>
                    ))}
                </nav>
                <h1 className="font-serif text-[32px] leading-[1.15] font-semibold tracking-[-0.015em] text-[#1C1B18]">
                    {title}
                </h1>
                {subtitle && <p className="text-[14px] text-[#57544D]">{subtitle}</p>}
            </div>

            {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
        </header>
    );
}
