import React from 'react';

import {
  LiveTrayExpandedGrid,
  LiveTrayPrimaryButton,
  LiveTraySecondaryLinks,
} from '@/components/liveTray/LiveTrayExpandedGrid';
import type { ActionLiveTray, LiveTrayAction, LiveTrayTemplateProps } from '@/components/liveTray/types';
import { getLiveTrayRealmColor } from '@/theme/liveTrayTokens';
import { useColorScheme } from 'react-native';

export function ActionTray({ tray, onPrimaryAction, onSecondaryAction }: LiveTrayTemplateProps<ActionLiveTray>) {
  return (
    <ActionTrayContent
      detail={tray.detail}
      onPrimaryPress={() => onPrimaryAction(tray)}
      onSecondaryPress={(action) => onSecondaryAction(tray, action)}
      primaryActionLabel={tray.primaryActionLabel}
      realm={tray.realm}
      secondaryActions={tray.secondaryActions}
      subtitle={tray.subtitle}
      title={tray.title}
    />
  );
}

export function ActionTrayContent({
  title,
  subtitle,
  detail,
  realm,
  primaryActionLabel,
  secondaryActions,
  onPrimaryPress,
  onSecondaryPress,
  footer,
}: {
  title: string;
  subtitle: string;
  detail?: string;
  privacy?: string;
  realm: ActionLiveTray['realm'];
  primaryActionLabel: string;
  secondaryActions: LiveTrayAction[];
  onPrimaryPress: () => void;
  onSecondaryPress: (action: LiveTrayAction) => void;
  footer?: React.ReactNode;
}) {
  const scheme = useColorScheme();
  const color = getLiveTrayRealmColor(realm, scheme);

  return (
    <LiveTrayExpandedGrid
      detail={detail}
      footer={footer}
      realm={realm}
      realmLabel={title}
      right={
        <>
          <LiveTrayPrimaryButton label={primaryActionLabel} realm={realm} onPress={onPrimaryPress} />
          <LiveTraySecondaryLinks actions={secondaryActions} color={color.ink} onPress={onSecondaryPress} />
        </>
      }
      title={subtitle}
    />
  );
}
