"use client";

import { FC, MouseEvent } from "react";
import { Pencil } from "lucide-react";

import { cn } from "@/src/lib/utils";
import { useIsAdmin } from "@/src/hooks/use-is-admin";

interface EditActionButtonProps {
  onClick: () => void;
  label?: string;
  showLabel?: boolean;
  disabled?: boolean;
  className?: string;
}

const EditActionButton: FC<EditActionButtonProps> = ({
  onClick,
  label = "Edit",
  showLabel = false,
  disabled = false,
  className,
}) => {
  const isAdmin = useIsAdmin();

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    // Rows are often clickable themselves (open/view); don't trigger that too.
    e.stopPropagation();
    onClick();
  };

  // Editing records is restricted to admins (Is_Admin === 1) across every list.
  if (!isAdmin) return null;

  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={handleClick}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11.5px] font-semibold cursor-pointer whitespace-nowrap",
        "bg-blue-50 text-blue-700 border-blue-200",
        "hover:bg-blue-100 hover:shadow-sm hover:-translate-y-px active:translate-y-0 transition-all duration-100",
        "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0",
        className,
      )}
    >
      <Pencil className="h-3.5 w-3.5" />
      {showLabel && <span>{label}</span>}
    </button>
  );
};

export default EditActionButton;
