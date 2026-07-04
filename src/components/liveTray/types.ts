import type React from 'react';
import type { ImageSourcePropType } from 'react-native';

import { liveTrayPriorityRank } from '@/theme/liveTrayTokens';

export type LiveTrayRealm =
  | 'water'
  | 'baby'
  | 'mood'
  | 'fitness'
  | 'sports'
  | 'nutrition'
  | 'period'
  | 'pregnancy'
  | 'medication'
  | 'family'
  | 'kids'
  | 'caregiver'
  | 'documents'
  | 'travel'
  | 'event'
  | 'task'
  | 'work'
  | 'ai'
  | 'emergency';

export type LiveTrayPriority = 'critical' | 'high' | 'normal' | 'low';

export type LiveTrayPrivacy = 'private' | 'family' | 'caregiver' | 'school' | 'work' | 'shared' | 'locked';

export type LiveTrayState = 'island' | 'compact' | 'standard' | 'detail';

export type LiveTrayAction = {
  id: string;
  label: string;
};

export type BaseLiveTray = {
  id: string;
  type: 'quantity' | 'mood' | 'action' | 'timeline' | 'reminder' | 'event' | 'travel' | 'task';
  realm: LiveTrayRealm;
  priority: LiveTrayPriority;
  privacy: LiveTrayPrivacy;
  title: string;
  subtitle: string;
  detail?: string;
  timestamp?: string;
  icon?: React.ReactNode;
};

export type QuantityLiveTray = BaseLiveTray & {
  type: 'quantity';
  unit: 'ml' | 'g' | 'kcal' | 'min' | 'dose' | 'bpm';
  value: number;
  step: number;
  min: number;
  max: number;
  progress?: number;
  goalLabel?: string;
  primaryActionLabel: string;
  secondaryActions?: LiveTrayAction[];
};

export type MoodLiveTray = BaseLiveTray & {
  type: 'mood';
  moodOptions: {
    id: string;
    label: string;
    value: number;
    icon?: React.ReactNode;
    asset?: ImageSourcePropType;
    fallbackEmoji?: string;
  }[];
  selectedMoodId?: string;
  primaryActionLabel?: string;
  otherLabel?: string;
};

export type ActionLiveTray = BaseLiveTray & {
  type: 'action';
  primaryActionLabel: string;
  secondaryActions: LiveTrayAction[];
};

export type TimelineLiveTray = BaseLiveTray & {
  type: 'timeline';
  currentStep?: string;
  progressLabel?: string;
  progress?: number;
  primaryActionLabel: string;
  secondaryActions: LiveTrayAction[];
};

export type ReminderLiveTray = BaseLiveTray & {
  type: 'reminder';
  primaryActionLabel: string;
  secondaryActions: LiveTrayAction[];
};

export type EventLiveTray = BaseLiveTray & {
  type: 'event';
  primaryActionLabel: string;
  secondaryActions: LiveTrayAction[];
};

export type TravelLiveTray = BaseLiveTray & {
  type: 'travel';
  primaryActionLabel: string;
  secondaryActions: LiveTrayAction[];
};

export type TaskLiveTray = BaseLiveTray & {
  type: 'task';
  dueLabel?: string;
  checklistCount?: {
    done: number;
    total: number;
  };
  primaryActionLabel: string;
  secondaryActions: LiveTrayAction[];
};

export type LiveTray =
  | QuantityLiveTray
  | MoodLiveTray
  | ActionLiveTray
  | TimelineLiveTray
  | ReminderLiveTray
  | EventLiveTray
  | TravelLiveTray
  | TaskLiveTray;

export type LiveTrayTemplateProps<T extends LiveTray> = {
  tray: T;
  onPrimaryAction: (tray: T) => void;
  onSecondaryAction: (tray: T, action: LiveTrayAction) => void;
};

export function sortLiveTrays(trays: LiveTray[]) {
  return [...trays].sort((a, b) => liveTrayPriorityRank[a.priority] - liveTrayPriorityRank[b.priority]);
}
