type SparklineTone = 'stone' | 'sky' | 'emerald' | 'rose';

interface KpiCardProps {
    label: string;
    value: number | string;
    meta?: string;
    tone?: SparklineTone;
    wavePath?: string;
    valueClassName?: string;
    metaClassName?: string;
    alertBorder?: boolean;
}

const WAVE_PATHS = [
    'M0 24 C 36 22, 68 18, 108 19 C 148 20, 178 11, 214 14 C 248 17, 276 23, 320 22',
    'M0 23 C 42 20, 74 22, 118 16 C 156 10, 188 18, 228 15 C 266 12, 290 19, 320 21',
    'M0 25 C 34 22, 72 13, 112 16 C 150 19, 184 22, 224 14 C 260 7, 292 17, 320 20',
];

const TONE_STYLES: Record<SparklineTone, { stroke: string; fill: string }> = {
    stone: { stroke: '#C8C3B8', fill: '#F2F0EA' },
    sky: { stroke: '#93C5FD', fill: '#EFF6FF' },
    emerald: { stroke: '#86C9A8', fill: '#ECFDF5' },
    rose: { stroke: '#FCA5A5', fill: '#FFF1F2' },
};

export default function KpiCard({
    label,
    value,
    meta,
    tone = 'stone',
    wavePath = WAVE_PATHS[0],
    valueClassName = 'text-[#1C1B18]',
    metaClassName = 'text-[#78756C]',
    alertBorder = false,
}: KpiCardProps) {
    const palette = TONE_STYLES[tone];

    return (
        <div
            className={`relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border bg-white pt-4 shadow-[0_1px_2px_rgba(24,24,20,0.04)] ${
                alertBorder ? 'border-rose-300' : 'border-[#E8E6DF]'
            }`}
        >
            <div className="relative z-10 px-5">
                <p className="text-[13px] font-medium text-[#78756C]">{label}</p>
                <p
                    className={`mt-2 text-[30px] leading-[1.1] font-semibold tracking-[-0.02em] tabular-nums ${valueClassName}`}
                >
                    {value}
                </p>
                {meta && <p className={`mt-1.5 text-[12px] font-medium tabular-nums ${metaClassName}`}>{meta}</p>}
            </div>

            <svg
                viewBox="0 0 320 30"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="mt-2 h-7 w-full shrink-0"
            >
                <path d={`${wavePath} L320 30 L0 30 Z`} fill={palette.fill} opacity="0.65" />
                <path d={wavePath} fill="none" stroke={palette.stroke} strokeWidth="1.5" />
            </svg>
        </div>
    );
}

export { WAVE_PATHS };
