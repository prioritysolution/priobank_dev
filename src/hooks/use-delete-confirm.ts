"use client";

import { useCallback, useState } from "react";

/**
 * Tracks which row the user asked to delete and runs the delete call once
 * they confirm. `onDelete` must resolve to `true` on success; the dialog
 * stays open on failure so the user can retry or cancel.
 */
export const useDeleteConfirm = <T>(
  onDelete: (row: T) => Promise<boolean>,
) => {
  const [target, setTarget] = useState<T | null>(null);
  const [deleting, setDeleting] = useState(false);

  const requestDelete = useCallback((row: T) => setTarget(row), []);

  const onOpenChange = useCallback(
    (open: boolean) => {
      if (!open && !deleting) setTarget(null);
    },
    [deleting],
  );

  const confirmDelete = useCallback(async () => {
    if (!target) return;
    setDeleting(true);
    try {
      const ok = await onDelete(target);
      if (ok) setTarget(null);
    } finally {
      setDeleting(false);
    }
  }, [onDelete, target]);

  return {
    target,
    open: target !== null,
    deleting,
    requestDelete,
    onOpenChange,
    confirmDelete,
  };
};
