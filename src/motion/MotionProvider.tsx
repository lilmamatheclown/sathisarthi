import React, { createContext, useContext } from 'react';
import { MotionConfig } from 'motion/react';
import { DeviceCapabilities, useDeviceCapabilities } from './useDeviceCapabilities';

const DeviceCapabilitiesContext = createContext<DeviceCapabilities | null>(null);

export const MotionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const capabilities = useDeviceCapabilities();

  return (
    <MotionConfig reducedMotion="user">
      <DeviceCapabilitiesContext.Provider value={capabilities}>
        {children}
      </DeviceCapabilitiesContext.Provider>
    </MotionConfig>
  );
};

export function useMotionCapabilities(): DeviceCapabilities {
  const ctx = useContext(DeviceCapabilitiesContext);
  const fallback = useDeviceCapabilities();
  return ctx || fallback;
}
