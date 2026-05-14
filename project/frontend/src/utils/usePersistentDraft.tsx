import React, {
  Dispatch,
  SetStateAction,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

type StorageKind = "local" | "session";

type DraftEnvelope<T> = {
  data: T;
  updatedAt: number;
  version: number;
  fileNotice?: string;
};

type Options<T> = {
  debounceMs?: number;
  enabled?: boolean;
  storage?: StorageKind;
  isEmpty?: (state: T) => boolean;
  beforeUnload?: boolean;
  fileNotice?: string;
};

const VERSION = 1;
const PREFIX = "draft";

const getStorage = (kind: StorageKind) => {
  if (typeof window === "undefined") return null;
  try {
    return kind === "session" ? window.sessionStorage : window.localStorage;
  } catch {
    return null;
  }
};

const defaultIsEmpty = (state: unknown) => {
  if (state == null) return true;
  if (typeof state === "string") return state.trim() === "";
  if (Array.isArray(state)) return state.length === 0;
  if (typeof state === "object") {
    return Object.values(state as Record<string, unknown>).every((value) => {
      if (typeof value === "string") return value.trim() === "";
      if (Array.isArray(value)) return value.length === 0;
      return value == null || value === false;
    });
  }
  return false;
};

export const usePersistentDraft = <T,>(
  key: string,
  state: T,
  setState: Dispatch<SetStateAction<T>>,
  options: Options<T> = {},
) => {
  const {
    debounceMs = 500,
    enabled = true,
    storage = "local",
    isEmpty = defaultIsEmpty,
    beforeUnload = true,
    fileNotice,
  } = options;
  const fullKey = useMemo(() => `${PREFIX}:${key}`, [key]);
  const [restored, setRestored] = useState(false);
  const hydratedRef = useRef(false);
  const initialSnapshotRef = useRef<string | null>(null);

  const serialize = useCallback((value: T) => JSON.stringify(value), []);

  useEffect(() => {
    if (!enabled || hydratedRef.current) return;
    hydratedRef.current = true;
    initialSnapshotRef.current = serialize(state);

    const target = getStorage(storage);
    if (!target) return;

    try {
      const raw = target.getItem(fullKey);
      if (!raw) return;
      const parsed = JSON.parse(raw) as DraftEnvelope<T>;
      if (parsed?.version !== VERSION || !("data" in parsed)) return;
      if (isEmpty(parsed.data)) return;
      setState(parsed.data);
      setRestored(true);
    } catch (error) {
      console.warn(`Unable to restore draft ${fullKey}:`, error);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, fullKey, storage]);

  useEffect(() => {
    if (!enabled || !hydratedRef.current) return;
    const target = getStorage(storage);
    if (!target) return;

    const timeoutId = window.setTimeout(() => {
      try {
        if (isEmpty(state)) {
          target.removeItem(fullKey);
          return;
        }

        const payload: DraftEnvelope<T> = {
          data: state,
          updatedAt: Date.now(),
          version: VERSION,
          fileNotice,
        };
        target.setItem(fullKey, JSON.stringify(payload));
      } catch (error) {
        console.warn(`Unable to persist draft ${fullKey}:`, error);
      }
    }, debounceMs);

    return () => window.clearTimeout(timeoutId);
  }, [debounceMs, enabled, fileNotice, fullKey, isEmpty, state, storage]);

  const clearDraft = useCallback(() => {
    const target = getStorage(storage);
    target?.removeItem(fullKey);
    setRestored(false);
    initialSnapshotRef.current = serialize(state);
  }, [fullKey, serialize, state, storage]);

  const hasUnsavedChanges = useMemo(() => {
    if (!enabled || isEmpty(state)) return false;
    const initial = initialSnapshotRef.current;
    return initial === null ? false : serialize(state) !== initial;
  }, [enabled, isEmpty, serialize, state]);

  useEffect(() => {
    if (!beforeUnload || !hasUnsavedChanges) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [beforeUnload, hasUnsavedChanges]);

  return { restored, clearDraft, hasUnsavedChanges, draftKey: fullKey };
};

export const DraftRestoredNotice = ({
  restored,
  onClear,
  fileNotice,
}: {
  restored: boolean;
  onClear: () => void;
  fileNotice?: string;
}) => {
  if (!restored) return null;

  return (
    <div
      className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
      role="status"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <span>
          Draft restored.{" "}
          {fileNotice || "Review your changes before saving or submitting."}
        </span>
        <button
          type="button"
          onClick={onClear}
          className="font-semibold text-amber-800 underline"
        >
          Clear draft
        </button>
      </div>
    </div>
  );
};
