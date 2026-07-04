import React, { createContext, PropsWithChildren, useContext, useMemo } from 'react';

import { mockLiveTrays } from '@/components/liveTray/mockLiveTrays';
import { LiveTray, sortLiveTrays } from '@/components/liveTray/types';

type LiveTrayContextValue = {
  trays: LiveTray[];
};

const LiveTrayContext = createContext<LiveTrayContextValue | null>(null);

export function LiveTrayProvider({ children, trays = mockLiveTrays }: PropsWithChildren<{ trays?: LiveTray[] }>) {
  const value = useMemo(() => ({ trays: sortLiveTrays(trays) }), [trays]);

  return <LiveTrayContext.Provider value={value}>{children}</LiveTrayContext.Provider>;
}

export function useLiveTrays() {
  const context = useContext(LiveTrayContext);

  if (!context) {
    return { trays: sortLiveTrays(mockLiveTrays) };
  }

  return context;
}
