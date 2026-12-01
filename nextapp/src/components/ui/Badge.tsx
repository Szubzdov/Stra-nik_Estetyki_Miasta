import type { IncidentType, IncidentSubtype, Priority, Status } from '@/types/incident';
import {
  INCIDENT_TYPE_LABEL,
  INCIDENT_SUBTYPE_LABEL,
  PRIORITY_LABEL,
  STATUS_LABEL,
} from '@/constants/theme';

/** Wszystkie dozwolone warianty odznaki */
export type BadgeVariant =
  | 'crime'
  | 'violation'
  | 'false_alarm'
  | 'completed'
  | 'priority-high'
  | 'priority-medium'
  | 'priority-low'
  | 'status-pending'
  | 'status-active'
  | 'status-done'
  | 'status-false_alarm';

/** Style Tailwind dla każdego wariantu — tło + kolor tekstu */
const VARIANT_STYLES: Record<BadgeVariant, string> = {
  crime:           'bg-red-500/20 text-red-400 border border-red-500/30',
  violation:       'bg-orange-500/20 text-orange-400 border border-orange-500/30',
  false_alarm:     'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
  completed:       'bg-green-500/20 text-green-400 border border-green-500/30',
  'priority-high':   'bg-red-600/25 text-red-300 border border-red-600/40',
  'priority-medium': 'bg-amber-600/25 text-amber-300 border border-amber-600/40',
  'priority-low':    'bg-blue-600/25 text-blue-300 border border-blue-600/40',
  'status-pending':      'bg-slate-500/20 text-slate-300 border border-slate-500/30',
  'status-active':       'bg-blue-500/20 text-blue-300 border border-blue-500/30',
  'status-done':         'bg-green-500/20 text-green-300 border border-green-500/30',
  'status-false_alarm':  'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30',
};

interface BadgeProps {
  variant: BadgeVariant;
  /** Opcjonalny tekst — jeśli pominięty, używana jest etykieta z variant */
  label?: string;
  className?: string;
}

/**
 * Odznaka statusu/typu/priorytetu incydentu.
 * Każdy wariant ma własny kolor tła i tekstu z półprzezroczystością.
 */
export const Badge = ({ variant, label, className = '' }: BadgeProps) => {
  const resolvedLabel = label ?? resolveLabelFromVariant(variant);
  const styles = VARIANT_STYLES[variant];

  return (
    <span
      className={`
        inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold uppercase tracking-wide
        ${styles} ${className}
      `}
    >
      {resolvedLabel}
    </span>
  );
};

/**
 * Generuje Badge dla typu incydentu z automatyczną polską etykietą.
 */
export const IncidentTypeBadge = ({ type }: { type: IncidentType }) => (
  <Badge variant={type} label={INCIDENT_TYPE_LABEL[type]} />
);

/**
 * Generuje Badge dla podtypu — używa wariantu nadrzędnego typu.
 */
export const SubtypeBadge = ({ subtype, parentType }: { subtype: IncidentSubtype; parentType: IncidentType }) => (
  <Badge variant={parentType} label={INCIDENT_SUBTYPE_LABEL[subtype]} />
);

/**
 * Generuje Badge dla priorytetu.
 */
export const PriorityBadge = ({ priority }: { priority: Priority }) => (
  <Badge
    variant={`priority-${priority}` as BadgeVariant}
    label={PRIORITY_LABEL[priority]}
  />
);

/**
 * Generuje Badge dla statusu zgłoszenia.
 */
export const StatusBadge = ({ status }: { status: Status }) => {
  const variantMap: Record<Status, BadgeVariant> = {
    pending:    'status-pending',
    in_progress: 'status-active',
    completed:  'status-done',
    false_alarm: 'status-false_alarm',
  };

  return (
    <Badge
      variant={variantMap[status]}
      label={STATUS_LABEL[status]}
    />
  );
};

/** Mapuje wariant na etykietę gdy nie podano label jawnie */
const resolveLabelFromVariant = (variant: BadgeVariant): string => {
  const labelMap: Record<BadgeVariant, string> = {
    crime: 'Przestępstwo',
    violation: 'Wykroczenie',
    false_alarm: 'Alarm fałszywy',
    completed: 'Zakończone',
    'priority-high': 'Wysoki',
    'priority-medium': 'Średni',
    'priority-low': 'Niski',
    'status-pending': 'W Oczekiwaniu',
    'status-active': 'W Trakcie',
    'status-done': 'Zakończone',
    'status-false_alarm': 'Fałszywy Alarm',
  };
  return labelMap[variant];
};
