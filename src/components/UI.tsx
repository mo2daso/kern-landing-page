import { useEffect, useId, useRef, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Moon, Sun, X, Check } from "lucide-react";
import { useStore } from "../lib/store";
import type { Status } from "../lib/data";
export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="brand" aria-label="Kern home">
      <img src="/kern-symbol.svg" alt="" />
      {!compact && <span className="wordmark">kern</span>}
    </Link>
  );
}
export function ThemeButton() {
  const { workspace, toggleTheme } = useStore();
  return (
    <button
      className="icon-button"
      aria-label={
        "Switch to " +
        (workspace.theme === "dark" ? "light" : "dark") +
        " theme"
      }
      onClick={toggleTheme}
    >
      {workspace.theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
    </button>
  );
}
export function Badge({ status }: { status: Status }) {
  return (
    <span
      className={
        "status " +
        (status === "Past due"
          ? "warn"
          : status === "Trial"
            ? "trial"
            : status === "Canceled" || status === "Paused"
              ? "neutral"
              : "")
      }
    >
      {status}
    </span>
  );
}
export function Avatar({ name }: { name: string }) {
  return (
    <span className="avatar" aria-hidden="true">
      {name
        .split(/[ &]+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((v) => v[0])
        .join("")}
    </span>
  );
}
export function CheckItem({ children }: { children: ReactNode }) {
  return (
    <li>
      <Check size={16} />
      {children}
    </li>
  );
}
export function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const dialog = ref.current;
    dialog?.showModal();
    return () => {
      dialog?.close();
      previous?.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) {
          const r = ref.current.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            onClose();
        }
      }}
    >
      <div className="modal-heading">
        <h2 id={titleId}>{title}</h2>
        <button
          className="icon-button"
          onClick={onClose}
          aria-label="Close dialog"
        >
          <X size={19} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
