import {
    IconAlertCircle,
    IconCalendarClock,
    IconCar,
    IconCheckCircle,
    IconClock,
    IconWrench,
} from '@/components/Icons';

export type StatusPillVariant =
    | 'regular'
    | 'rtr'
    | 'ready'
    | 'maintenance'
    | 'conflict'
    | 'booked'
    | 'cancelled'
    | 'inactive'
    | 'active'
    | 'role';

interface StatusPillProps {
    variant: StatusPillVariant;
    label: string;
    hideIcon?: boolean;
}

const VARIANT_CLASSES: Record<StatusPillVariant, string> = {
    regular: 'bg-sky-50 text-sky-800 border-sky-200/70',
    rtr: 'bg-emerald-50 text-emerald-800 border-emerald-200/70',
    ready: 'bg-emerald-50 text-emerald-800 border-emerald-200/70',
    active: 'bg-emerald-50 text-emerald-800 border-emerald-200/70',
    maintenance: 'bg-rose-50 text-rose-800 border-rose-200/70',
    conflict: 'bg-rose-50 text-rose-800 border-rose-200/70',
    booked: 'bg-amber-50 text-amber-800 border-amber-200/70',
    cancelled: 'bg-stone-100 text-stone-600 border-stone-200/80',
    inactive: 'bg-stone-100 text-stone-600 border-stone-200/80',
    role: 'bg-[#F2F1EB] text-[#57544D] border-[#E8E6DF]',
};

function renderIcon(variant: StatusPillVariant) {
    const className = 'h-3 w-3 shrink-0';
    switch (variant) {
        case 'regular':
            return <IconCar className={className} />;
        case 'rtr':
        case 'ready':
        case 'active':
            return <IconCheckCircle className={className} />;
        case 'maintenance':
            return <IconWrench className={className} />;
        case 'conflict':
            return <IconAlertCircle className={className} />;
        case 'booked':
            return <IconCalendarClock className={className} />;
        case 'cancelled':
        case 'inactive':
            return <IconClock className={className} />;
        default:
            return null;
    }
}

export default function StatusPill({ variant, label, hideIcon = false }: StatusPillProps) {
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[12px] leading-[1.35] font-medium whitespace-nowrap ${VARIANT_CLASSES[variant]}`}
        >
            {!hideIcon && renderIcon(variant)}
            <span>{label}</span>
        </span>
    );
}
