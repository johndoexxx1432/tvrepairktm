import { TVType, RepairStatus, FormFieldOption, ProductCondition, JobType, PaymentStatus } from './types';

export const TV_TYPES_OPTIONS: FormFieldOption[] = Object.values(TVType).map(v => ({ value: v, label: v }));

export const REPAIR_STATUS_OPTIONS: FormFieldOption[] = [
    { value: RepairStatus.SUBMITTED, label: 'Submitted' },
    { value: RepairStatus.RECEIVED, label: 'Received' },
    { value: RepairStatus.DIAGNOSING, label: 'Diagnosing' },
    { value: RepairStatus.WAITING_PARTS, label: 'Waiting Parts' },
    { value: RepairStatus.REPAIRING, label: 'Repairing' },
    { value: RepairStatus.READY, label: 'Ready' },
    { value: RepairStatus.DELIVERED, label: 'Delivered' },
    { value: RepairStatus.CANCELLED, label: 'Cancelled' },
];

export const PAYMENT_STATUS_OPTIONS: FormFieldOption[] = [
    { value: PaymentStatus.UNPAID, label: "Unpaid" },
    { value: PaymentStatus.PARTIAL, label: "Partial" },
    { value: PaymentStatus.PAID, label: "Paid" },
];

export const PRODUCT_CONDITION_OPTIONS: FormFieldOption[] = [
    { value: ProductCondition.New, label: 'New' },
    { value: ProductCondition.UsedLikeNew, label: 'Used - Like New' },
    { value: ProductCondition.UsedGood, label: 'Used - Good' },
    { value: ProductCondition.ForParts, label: 'For Parts' },
];

export const JOB_TYPE_OPTIONS: FormFieldOption[] = [
    { value: JobType.FullTime, label: 'Full-time' },
    { value: JobType.PartTime, label: 'Part-time' },
    { value: JobType.Internship, label: 'Internship' },
    { value: JobType.Contract, label: 'Contract' },
    { value: JobType.Apprenticeship, label: 'Apprenticeship' },
];


export const GUEST_USER_ID = 'guest_user';
export const ADMIN_EMAIL = 'tvrepairkathmandu@gmail.com';
export const HISTORICAL_REPAIR_COUNT = 10000;
export const SOCIAL_LOGIN_ENABLED =
    (import.meta as { env?: Record<string, string | boolean> }).env?.VITE_SOCIAL_LOGIN_ENABLED === 'true';
