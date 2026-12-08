

"use client";

import { Textarea } from "@heroui/react";
import { FieldValues, Control, Path } from "react-hook-form";

import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/src/components/ui/form";

interface InputProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  size?: "sm" | "md" | "lg";
  radius?: "none" | "sm" | "md" | "lg" | "full";
  variant?: "bordered" | "underlined" | "flat" | "faded";
  labelPlacement?: "inside" | "outside" | "outside-left";
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  rows?: number;
  maxRows?: number;
  description?: string;
  isRequired?: boolean;
}

const TextareaField = <T extends FieldValues>({
  control,
  name,
  label,
  size = "lg",
  radius = "sm",
  variant = "bordered",
  labelPlacement = "outside",
  placeholder,
  className,
  disabled = false,
  rows = 3,
  maxRows = 8,
  description,
  isRequired = false,
}: InputProps<T>) => {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FormItem className="w-full ">
          <FormControl>
            <Textarea
              label={label}
              size={size}
              radius={radius}
              variant={variant}
              labelPlacement={labelPlacement}
              placeholder={placeholder}
              aria-label={label}
              isRequired={isRequired}
              description={description}
              isInvalid={!!fieldState?.error?.message}
              errorMessage={fieldState?.error?.message}
              isDisabled={disabled}
              isReadOnly={disabled}
              minRows={rows}
              maxRows={maxRows}
              // HeroUI's wrapper treats Space/Enter as a press and cancels them. react-aria stops
              // propagation by default, so only those two keys stay inside the textarea.
              onKeyDown={(e) => {
                if (e.key === " " || e.key === "Enter") return;
                if ("continuePropagation" in e) e.continuePropagation();
              }}
              autoComplete="one-time-code"
              classNames={{
                base: "w-full data-[disabled=true]:opacity-100",
                label: [
                  "text-xs sm:text-sm font-semibold text-slate-600",
                  "pb-1",
                  "group-data-[disabled=true]:opacity-100",
                ]
                  .filter(Boolean)
                  .join(" "),

                inputWrapper: [
                  "border rounded-lg w-full min-h-[80px] sm:min-h-[96px]",
                  "border-slate-200 bg-white",
                  "transition-colors duration-200",
                  "shadow-none",
                  "data-[focus=true]:border-primary",
                  "data-[focus=true]:ring-2 data-[focus=true]:ring-primary/10",
                  fieldState?.error?.message
                    ? "border-red-400 data-[focus=true]:border-red-400 data-[focus=true]:ring-red-100"
                    : "",
                  disabled ? "cursor-not-allowed bg-muted/80" : "",
                  "group-data-[disabled=true]:bg-muted/80 group-data-[disabled=true]:opacity-100 group-data-[disabled=true]:cursor-not-allowed",
                ]
                  .filter(Boolean)
                  .join(" "),
                input: [
                  "text-sm sm:text-base text-slate-800",
                  "placeholder:text-slate-400",
                  "resize-none leading-relaxed",
                  disabled ? "cursor-not-allowed" : "",
                  "group-data-[disabled=true]:opacity-100 group-data-[disabled=true]:cursor-not-allowed disabled:opacity-100 disabled:cursor-not-allowed",
                ]
                  .filter(Boolean)
                  .join(" "),
                description: "text-xs text-slate-400 mt-1",
                errorMessage: "text-xs text-red-500 mt-1 font-medium",
              }}
              className={className}
              {...field}
              value={field.value ?? ""}
            />
          </FormControl>
          {/* Fallback message renderer for shadcn FormMessage if needed */}
          <FormMessage className="text-xs text-red-500 font-medium" />
        </FormItem>
      )}
    />
  );
};

export default TextareaField;
