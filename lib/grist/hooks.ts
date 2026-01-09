import { DependencyList, EffectCallback, useEffect, useState } from "react";

const GRIST_MAX_ATTEMPTS = 10;
const GRIST_ATTEMPT_INTERVAL_MS = 1000;

const shouldComplainAboutGrist = () => {
  if (typeof window === "undefined") return false;
  // When the widget is opened directly in a browser tab (not inside Grist),
  // window === window.parent. In that dev scenario we don't want to spam errors.
  return window !== window.parent;
};

const useIsGristAvailable = () => {
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    let counter = 0;
    let cancelled = false;
    const checkGrist = () => {
      if (cancelled) return;
      if (typeof grist !== "undefined") {
        setIsAvailable(true);
      } else {
        counter++;
        if (counter < GRIST_MAX_ATTEMPTS) {
          setTimeout(checkGrist, GRIST_ATTEMPT_INTERVAL_MS);
        } else {
          setIsAvailable(false);
          const message = `Grist is not available (tried ${counter} times)`;
          if (shouldComplainAboutGrist()) {
            console.error(message);
          } else {
            console.info(
              `${message}. Ouvrez cette page depuis un widget Grist pour activer l'API.`,
            );
          }
        }
      }
    };
    checkGrist();
    return () => {
      cancelled = true;
    };
  }, []);
  return isAvailable;
};

export const useGristEffect = (fn: EffectCallback, deps?: DependencyList) => {
  const isAvailable = useIsGristAvailable();
  return useEffect(() => {
    if (isAvailable) {
      fn();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAvailable, fn, ...(deps ? deps : [])]);
};
