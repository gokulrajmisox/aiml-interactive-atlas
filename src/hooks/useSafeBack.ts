import { useCallback } from "react";
import { useNavigate } from "react-router-dom";

/**
 * React Router stores `{ idx: number }` in `window.history.state`.
 * Unlike `window.history.length > 1` (which is true even when a user arrives directly
 * from an external site or search engine), `idx > 0` guarantees there is a valid
 * previous in-app history entry to pop back to.
 */
export function canGoBackInApp(): boolean {
  if (typeof window === "undefined") return false;
  const state = window.history.state as { idx?: unknown } | null;
  return typeof state?.idx === "number" && state.idx > 0;
}

/**
 * Navigate back to the previous in-app page when safe, otherwise navigate
 * directly to a guaranteed valid parent route.
 */
export function useSafeBack(fallbackPath: string) {
  const navigate = useNavigate();
  const hasInAppHistory = canGoBackInApp();

  const goBack = useCallback(() => {
    if (canGoBackInApp()) {
      navigate(-1);
    } else {
      navigate(fallbackPath);
    }
  }, [navigate, fallbackPath]);

  return { goBack, hasInAppHistory };
}
