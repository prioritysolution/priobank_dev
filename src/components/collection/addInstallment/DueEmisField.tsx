"use client";

import { useState } from "react";
import { Eye } from "lucide-react";
import { Button } from "@/src/components/ui/button";
import DueEmisDialog from "./DueEmisDialog";

interface DueEmisFieldProps {
  value?: string | number;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  paidEmisCount?: number;
}

const DueEmisField = ({
  value = "0",
  label = "Due EMIs",
  placeholder = "0",
  disabled = false,
  paidEmisCount = 0,
}: DueEmisFieldProps) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  return (
    <>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          {label && (
            <label className="block text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-slate-700">
              {label}
            </label>
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setIsDialogOpen(true)}
            disabled={disabled}
            className="h-8 w-8 p-0 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Eye className="h-4 w-4" />
          </Button>
        </div>
        <div className="relative">
          <input
            type="text"
            autoComplete="one-time-code"
            value={value}
            placeholder={placeholder}
            disabled={disabled}
            className={`
              flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background
              file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground
              disabled:cursor-not-allowed disabled:opacity-50
            `}
            readOnly
          />
        </div>
      </div>

      <DueEmisDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        paidEmisCount={paidEmisCount}
      />
    </>
  );
};

export default DueEmisField;
