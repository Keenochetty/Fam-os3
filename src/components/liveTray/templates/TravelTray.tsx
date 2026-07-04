import React from 'react';

import type { LiveTrayTemplateProps, TravelLiveTray } from '@/components/liveTray/types';
import { ActionTrayContent } from '@/components/liveTray/templates/ActionTray';

export function TravelTray({ tray, onPrimaryAction, onSecondaryAction }: LiveTrayTemplateProps<TravelLiveTray>) {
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
