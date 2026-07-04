import React from 'react';
import { Text, useColorScheme } from 'react-native';

import type { LiveTrayTemplateProps, TaskLiveTray } from '@/components/liveTray/types';
import { ActionTrayContent } from '@/components/liveTray/templates/ActionTray';
import { getLiveTrayRealmColor, liveTrayAlpha, liveTrayTypography } from '@/theme/liveTrayTokens';

export function TaskTray({ tray, onPrimaryAction, onSecondaryAction }: LiveTrayTemplateProps<TaskLiveTray>) {
  const scheme = useColorScheme();
  const color = getLiveTrayRealmColor(tray.realm, scheme);
  const checklist = tray.checklistCount ? `${tray.checklistCount.done}/${tray.checklistCount.total} done` : undefined;
  const detail = [tray.detail, tray.dueLabel, checklist].filter(Boolean).join(' / ');

  return (
    <ActionTrayContent
      detail={detail}
      footer={
        checklist ? (
          <Text style={[liveTrayTypography.caption, { color: liveTrayAlpha(color.ink, 0.58), marginTop: 8 }]}>
            Checklist {checklist}
          </Text>
        ) : null
      }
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
