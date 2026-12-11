import { useEffect, useState } from "react";

export interface ExperienceSignals {
  reducedMotion: boolean;
  saveData: boolean;
  cores?: number;
  memoryGB?: number;
}
export function shouldUseStaticView(signals: ExperienceSignals) {
  return (
    signals.reducedMotion ||
    signals.saveData ||
    (signals.cores !== undefined && signals.cores <= 2) ||
    (signals.memoryGB !== undefined && signals.memoryGB <= 2)
  );
}
export function useExperiencePolicy() {
  const [policy, setPolicy] = useState({
    ready: false,
    reducedMotion: false,
    constrained: false,
    mobile: false,
  });
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const mobile = matchMedia("(max-width: 680px)");
    const device = navigator as Navigator & {
      deviceMemory?: number;
      connection?: EventTarget & { saveData?: boolean };
    };
    const update = () => {
      const signals = {
        reducedMotion: motion.matches,
        saveData: !!device.connection?.saveData,
        cores: device.hardwareConcurrency || undefined,
        memoryGB: device.deviceMemory,
      };
      setPolicy({
        ready: true,
        reducedMotion: motion.matches,
        constrained: shouldUseStaticView(signals),
        mobile: mobile.matches,
      });
    };
    update();
    motion.addEventListener("change", update);
    mobile.addEventListener("change", update);
    device.connection?.addEventListener("change", update);
    return () => {
      motion.removeEventListener("change", update);
      mobile.removeEventListener("change", update);
      device.connection?.removeEventListener("change", update);
    };
  }, []);
  return policy;
}
