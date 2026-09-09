"use client";

import * as React from "react";
import { format, isAfter, isBefore, startOfDay, isValid, parse } from "date-fns";
import { Calendar as CalendarIcon, X } from "lucide-react";
import {
  useController,
  type Control,
  type FieldValues,
  type Path,
} from "react-hook-form";

import { cn } from "@/src/lib/utils";
import { Button } from "@/src/components/ui/button";
import { Calendar } from "@/src/components/ui/calendar";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverTrigger,
} from "@/src/components/ui/popover";
import { Input } from "@/src/components/ui/input";

// Utility to get cookie value
function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(";").shift() || null;
  return null;
}

interface DatePickerProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  dateFormat?: string;
  allowClear?: boolean;
  picker?: "date" | "month" | "year";
  isRequired?: boolean;
  disablePastAndFuture?: boolean;
  disableFuture?: boolean;
  disableBeforeStartDate?: boolean;
  showCurrentDate?: boolean;
  onChange?: (date: Date | null) => void;
  rules?: any;
  isManualInput?: boolean;
}

export function DatePicker<T extends FieldValues>({
  control,
  name,
  label,
  placeholder = "Select date",
  disabled = false,
  className,
  dateFormat = "dd-MM-yyyy",
  allowClear = true,
  picker = "date",
  isRequired = false,
  disablePastAndFuture = false,
  disableFuture = false,
  disableBeforeStartDate = false,
  showCurrentDate = false,
  onChange,
  rules,
  isManualInput = false,
}: DatePickerProps<T>) {
  const [open, setOpen] = React.useState(false);
  const [startDateFromCookie, setStartDateFromCookie] =
    React.useState<Date | null>(null);
  const [inputValue, setInputValue] = React.useState("");

  const {
    field,
    fieldState: { error },
  } = useController({
    name,
    control,
    rules: {
      required: isRequired ? "This field is required" : false,
      ...rules,
    },
  });

  // Load start date from cookie on mount
  React.useEffect(() => {
    const cookieVal = getCookie("PrioBankStartDate");
    if (cookieVal) {
      const d = new Date(cookieVal);
      if (!isNaN(d.getTime())) {
        setStartDateFromCookie(startOfDay(d));
      }
    }
  }, []);

  // Handle showCurrentDate logic
  React.useEffect(() => {
    if (showCurrentDate && !field.value) {
      const today = new Date();
      today.setHours(12, 0, 0, 0);
      field.onChange(today);
    }
  }, [showCurrentDate, field.value, field.onChange]);

  // Sync inputValue with field.value
  React.useEffect(() => {
    if (field.value) {
      const d = new Date(field.value);
      if (isValid(d)) {
        setInputValue(format(d, dateFormat));
      }
    } else {
      setInputValue("");
    }
  }, [field.value, dateFormat]);

  const date =
    (field.value as any) instanceof Date
      ? (field.value as Date)
      : field.value
        ? new Date(field.value as any)
        : undefined;

  const handleSelect = (newDate?: Date) => {
    let finalDate = newDate;
    if (finalDate) {
      finalDate = new Date(finalDate);
      finalDate.setHours(12, 0, 0, 0);
    }

    field.onChange(finalDate || null);
    if (onChange) onChange(finalDate || null);

    // Only close if it's a "date" picker or if a full selection is made
    // For month/year pickers, we might want to close on selection too
    setOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    field.onChange(null);
    if (onChange) onChange(null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value;
    
    // Only allow digits and handle dash insertion for dd-MM-yyyy
    const digits = value.replace(/\D/g, "");
    let formattedValue = "";
    
    if (digits.length > 0) {
      formattedValue += digits.substring(0, 2);
      if (digits.length >= 3) {
        formattedValue += "-" + digits.substring(2, 4);
        if (digits.length >= 5) {
          formattedValue += "-" + digits.substring(4, 8);
        }
      }
    }

    setInputValue(formattedValue);

    // Try to parse if we have a full string (dd-MM-yyyy is 10 chars)
    if (formattedValue.length === 10) {
      const parsedDate = parse(formattedValue, "dd-MM-yyyy", new Date());
      if (isValid(parsedDate)) {
        parsedDate.setHours(12, 0, 0, 0);

        if (!disabledDate(parsedDate)) {
          field.onChange(parsedDate);
          if (onChange) onChange(parsedDate);
        }
      }
    }
  };

  const handleInputBlur = () => {
    if (field.value) {
      const d = new Date(field.value);
      if (isValid(d)) {
        setInputValue(format(d, dateFormat));
      }
    } else {
      setInputValue("");
    }
  };

  const disabledDate = (d: Date) => {
    const today = startOfDay(new Date());
    const target = startOfDay(d);

    if (disableFuture && isAfter(target, today)) return true;
    if (
      disablePastAndFuture &&
      (isAfter(target, today) || isBefore(target, today))
    )
      return true;

    if (
      disableBeforeStartDate &&
      startDateFromCookie &&
      isBefore(target, startDateFromCookie)
    ) {
      return true;
    }

    return false;
  };

  const calendarContent = (
    <Calendar
      mode="single"
      selected={date}
      onSelect={handleSelect}
      disabled={disabledDate}
      initialFocus
      className="p-3"
    />
  );

  return (
    <div className="grid w-full gap-1.5">
      {label && (
        <label className="text-[13px] text-[#00264D] tracking-widest font-medium px-1 flex items-center">
          {label}
          {isRequired && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      <Popover open={open} onOpenChange={setOpen}>
        {isManualInput ? (
          <PopoverAnchor asChild>
            <div className="relative group w-full">
              <Input
                value={inputValue}
                onChange={handleInputChange}
                onBlur={handleInputBlur}
                placeholder={placeholder === "Select date" ? "DD-MM-YYYY" : placeholder}
                disabled={disabled}
                className={cn(
                    "w-full pr-20 h-11 transition-all duration-200",
                    error && "border-destructive focus-visible:ring-destructive/50",
                    disabled && "cursor-not-allowed bg-muted/80",
                    "disabled:opacity-100",
                    className,
                )}
              />

              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                {allowClear && date && !disabled && (
                  <div
                    className="p-1 rounded-full hover:bg-muted-foreground/20 transition-colors cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleClear(e);
                    }}
                  >
                    <X className="h-3 w-3 opacity-50" />
                  </div>
                )}
                <PopoverTrigger asChild>
                  <CalendarIcon className="h-4 w-4 opacity-70 cursor-pointer" />
                </PopoverTrigger>
              </div>
            </div>
          </PopoverAnchor>
        ) : (
          <PopoverTrigger asChild>
            <Button
              variant={"outline"}
              className={cn(
                "w-full justify-between text-left font-normal h-11 px-3 relative transition-all duration-200",
                "hover:bg-accent hover:text-accent-foreground",
                !date && "text-muted-foreground",
                error && "border-destructive focus-visible:ring-destructive/50",
                disabled && "cursor-not-allowed bg-muted/80",
                "disabled:opacity-100",
                className,
              )}
              disabled={disabled}
              type="button"
            >
              <span className="truncate">
                {date ? format(date, dateFormat) : placeholder}
              </span>
              <div className="flex items-center gap-2">
                {allowClear && date && !disabled && (
                  <div
                    className="p-1 rounded-full hover:bg-muted-foreground/20 transition-colors"
                    onClick={handleClear}
                  >
                    <X className="h-3 w-3 opacity-50" />
                  </div>
                )}
                <CalendarIcon className="h-4 w-4 opacity-70" />
              </div>
            </Button>
          </PopoverTrigger>
        )}
        <PopoverContent
          className="w-auto p-0 shadow-2xl border-border bg-popover"
          align="start"
        >
          {calendarContent}
        </PopoverContent>
      </Popover>

      {error && (
        <p className="text-[0.8rem] font-medium text-destructive px-1 animate-in fade-in slide-in-from-top-1">
          {error.message}
        </p>
      )}
    </div>
  );
}
