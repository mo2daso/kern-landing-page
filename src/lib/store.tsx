import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  defaultWorkspace,
  storedSubscribersSchema,
  readStored,
  seedSubscribers,
  workspaceSchema,
  writeStored,
  type Subscriber,
  type Workspace,
} from "./data";
type Toast = { message: string; error: boolean } | null;
type Store = {
  subscribers: Subscriber[];
  workspace: Workspace;
  saveSubscribers: (v: Subscriber[]) => boolean;
  saveWorkspace: (v: Workspace) => boolean;
  notify: (message: string, error?: boolean) => void;
  toggleTheme: () => void;
  toast: Toast;
  reset: () => void;
};
const Context = createContext<Store | null>(null);
const subKey = "kern:subscribers:v1",
  workKey = "kern:workspace:v1";
export function StoreProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(() => {
    try {
      const a = readStored(
        localStorage,
        subKey,
        storedSubscribersSchema,
        seedSubscribers,
      );
      const b = readStored(
        localStorage,
        workKey,
        workspaceSchema,
        () => defaultWorkspace,
      );
      return {
        subscribers: a.value,
        workspace: b.value,
        recovered: a.recovered || b.recovered,
      };
    } catch {
      return {
        subscribers: seedSubscribers(),
        workspace: defaultWorkspace,
        recovered: true,
      };
    }
  });
  const [subscribers, setSubscribers] = useState(initial.subscribers);
  const [workspace, setWorkspace] = useState(initial.workspace);
  const [toast, setToast] = useState<Toast>(
    initial.recovered
      ? {
          message:
            "Saved demo data was unavailable or invalid. Sample records have been restored in memory.",
          error: true,
        }
      : null,
  );
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const notify = (message: string, error = false) => {
    clearTimeout(timer.current);
    setToast({ message, error });
    timer.current = setTimeout(() => setToast(null), 5500);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    document.documentElement.dataset.theme = workspace.theme;
  }, [workspace.theme]);
  function saveSubscribers(v: Subscriber[]) {
    try {
      const parsed = storedSubscribersSchema.parse(v);
      writeStored(localStorage, subKey, parsed);
      setSubscribers(parsed);
      return true;
    } catch {
      notify(
        "Could not save records. Browser storage may be blocked or full; your previous data is unchanged.",
        true,
      );
      return false;
    }
  }
  function saveWorkspace(v: Workspace) {
    try {
      const parsed = workspaceSchema.parse(v);
      writeStored(localStorage, workKey, parsed);
      setWorkspace(parsed);
      return true;
    } catch {
      notify(
        "Could not save preferences. Check the fields and browser storage permissions.",
        true,
      );
      return false;
    }
  }
  function reset() {
    if (saveSubscribers(seedSubscribers()))
      notify(
        "Sample subscriber records restored. Workspace preferences were kept.",
      );
  }
  return (
    <Context.Provider
      value={{
        subscribers,
        workspace,
        saveSubscribers,
        saveWorkspace,
        notify,
        toast,
        reset,
        toggleTheme: () =>
          saveWorkspace({
            ...workspace,
            theme: workspace.theme === "dark" ? "light" : "dark",
          }),
      }}
    >
      {children}
      {toast && (
        <div
          className={"app-toast " + (toast.error ? "is-error" : "")}
          role={toast.error ? "alert" : "status"}
        >
          {toast.message}
          <button
            aria-label="Dismiss notification"
            onClick={() => setToast(null)}
          >
            ×
          </button>
        </div>
      )}
    </Context.Provider>
  );
}
export function useStore() {
  const value = useContext(Context);
  if (!value) throw new Error("StoreProvider missing");
  return value;
}
