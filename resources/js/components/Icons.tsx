import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

function baseProps(props: IconProps): SVGProps<SVGSVGElement> {
    return {
        width: 16,
        height: 16,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.5,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
        ...props,
    };
}

export function BrandMark(props: IconProps) {
    return (
        <svg width={24} height={24} viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0" {...props}>
            <rect width="24" height="24" rx="6" fill="#171717" />
            <path
                d="M6 15.5V9.5C6 8.95 6.45 8.5 7 8.5H12.5C14.16 8.5 15.5 9.84 15.5 11.5C15.5 12.88 14.57 14.04 13.3 14.39L16 15.5"
                stroke="#ffffff"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <path d="M9 12.5H17.5" stroke="#ffffff" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
    );
}

export function IconCalendarRange(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <rect width="18" height="18" x="3" y="4" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18M7 14h4M13 18h4" />
        </svg>
    );
}

export function IconSearchCheck(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.35-4.35M8 11l2 2 4-4" />
        </svg>
    );
}

export function IconClipboardList(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <rect width="8" height="4" x="8" y="2" rx="1" />
            <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
            <path d="M12 11h4M12 16h4M8 11h.01M8 16h.01" />
        </svg>
    );
}

export function IconCar(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L18 10l-2.3-4.6A2 2 0 0 0 13.9 4H10a2 2 0 0 0-1.8 1.1L6 10l-2.5 1.1C2.7 11.3 2 12.1 2 13v3c0 .6.4 1 1 1h2" />
            <circle cx="7" cy="17" r="2" />
            <path d="M9 17h6" />
            <circle cx="17" cy="17" r="2" />
        </svg>
    );
}

export function IconUsers(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
    );
}

export function IconSliders(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M2 14h4M10 8h4M18 16h4" />
        </svg>
    );
}

export function IconLogOut(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
        </svg>
    );
}

export function IconAlertCircle(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v4M12 16h.01" />
        </svg>
    );
}

export function IconCheckCircle(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <circle cx="12" cy="12" r="9" />
            <path d="m9 12 2 2 4-4" />
        </svg>
    );
}

export function IconClock(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
        </svg>
    );
}

export function IconShield(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
            <path d="m9 12 2 2 4-4" />
        </svg>
    );
}

export function IconArrowLeft(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
    );
}

export function IconPlus(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="M12 5v14M5 12h14" />
        </svg>
    );
}

export function IconPencil(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
            <path d="m15 5 4 4" />
        </svg>
    );
}

export function IconTrash(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
            <path d="M10 11v6M14 11v6" />
        </svg>
    );
}

export function IconQrCode(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <rect width="6" height="6" x="3" y="3" rx="1" />
            <rect width="6" height="6" x="15" y="3" rx="1" />
            <rect width="6" height="6" x="3" y="15" rx="1" />
            <path d="M15 15h2v2h-2zM19 15h2v2h-2zM15 19h2v2h-2zM19 19h2v2h-2z" />
        </svg>
    );
}

export function IconDownload(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
        </svg>
    );
}

export function IconUpload(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" />
        </svg>
    );
}

export function IconX(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="M18 6 6 18M6 6l12 12" />
        </svg>
    );
}

export function IconSearch(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.35-4.35" />
        </svg>
    );
}

export function IconHome(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z" />
        </svg>
    );
}

export function IconChevronDown(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="m6 9 6 6 6-6" />
        </svg>
    );
}

export function IconChevronUp(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="m18 15-6-6-6 6" />
        </svg>
    );
}

export function IconChevronRight(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="m9 18 6-6-6-6" />
        </svg>
    );
}

export function IconMenu(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
    );
}

export function IconWrench(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76Z" />
        </svg>
    );
}

export function IconCheck(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="m5 12 5 5L20 7" />
        </svg>
    );
}

export function IconCalendarClock(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5M16 2v4M8 2v4M3 10h5" />
            <circle cx="16" cy="16" r="6" />
            <path d="M16 14v2l1 1" />
        </svg>
    );
}

export function IconLayers(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="m12 2 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 17l9 5 9-5" />
        </svg>
    );
}

export function IconFilter(props: IconProps) {
    return (
        <svg {...baseProps(props)}>
            <path d="M3 5h18l-7 8v6l-4-2v-4L3 5Z" />
        </svg>
    );
}
