import React from 'react';

import type { EventLiveTray, LiveTrayTemplateProps } from '@/components/liveTray/types';
import { ActionTrayContent } from '@/components/liveTray/templates/ActionTray';

export function EventTray({ tray, onPrimaryAction, onSecondaryAction }: LiveTrayTemplateProps<EventLiveTray>) {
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
