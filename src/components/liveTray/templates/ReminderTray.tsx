import React from 'react';

import type { LiveTrayTemplateProps, ReminderLiveTray } from '@/components/liveTray/types';
import { ActionTrayContent } from '@/components/liveTray/templates/ActionTray';

export function ReminderTray({ tray, onPrimaryAction, onSecondaryAction }: LiveTrayTemplateProps<ReminderLiveTray>) {
  return (
    <ActionTrayContent
      detail={tray.detail}
      onPrimaryPress={() => onPrimaryAction(tray)}
      onSecondaryPress={(action) => onSecondaryAction(tray, action)}
      primaryActionLabel={tray.primaryActionLabel}
      privacy={tray.privacy}
      realm={tray.realm}
      secondaryActions={tray.secondaryActions}
      subtitle={tray.subtitle}
      title={tray.title}
    />
  );
}
