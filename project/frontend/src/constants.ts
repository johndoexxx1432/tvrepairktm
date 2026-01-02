import { TVType, RepairStatus, FormFieldOption, ProductCondition, JobType } from './types';

export const TV_TYPES_OPTIONS: FormFieldOption[] = Object.values(TVType).map(v => ({ value: v, label: v }));

export const REPAIR_STATUS_OPTIONS: FormFieldOption[] = [
    { value: RepairStatus.REQUESTED, label: 'Requested' },
    { value: RepairStatus.PICKED_UP, label: 'Picked Up' },
    { value: RepairStatus.DIAGNOSING, label: 'Diagnosing' },
    { value: RepairStatus.DIAGNOSED, label: 'Diagnosed - Quote Pending' },
    { value: RepairStatus.QUOTE_APPROVED, label: 'Quote Approved - Repairing' },
    { value: RepairStatus.QUOTE_REJECTED, label: 'Quote Rejected' },
    { value: RepairStatus.REPAIRING, label: 'Repairing' },
    { value: RepairStatus.REPAIRED, label: 'Repaired - Pending Delivery/Pickup' },
    { value: RepairStatus.DELIVERED, label: 'Delivered' },
    { value: RepairStatus.CANCELLED, label: 'Cancelled' },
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
