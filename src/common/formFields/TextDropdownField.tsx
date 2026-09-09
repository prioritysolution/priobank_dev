"use client";

import { useState, useEffect, useRef } from "react";
import { FieldValues, Control, Path } from "react-hook-form";
import {
  FormField,
  FormItem,
  FormControl,
  FormLabel,
  FormMessage,
} from "@/src/components/ui/form";
import { Input, Spinner } from "@heroui/react";
import { cn } from "@/src/lib/utils";

interface TextDropdownFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label: string;
  placeholder?: string;
  dataset: any[]; // Array of objects with name, value, and phone keys
  className?: string;
  disabled?: boolean;
  handleSelect: (id: number) => void; // Function to handle selection
  loading: boolean; // To show the loader
  loadMore: () => void; // Function to call the API when user scrolls to the bottom
}

const TextDropdownField = <T extends FieldValues>({
  control,
  name,
  label,
  placeholder = "Enter name",
  dataset,
  className,
  disabled = false,
  handleSelect,
  loading,
  loadMore, // Prop for loading more data from the parent
}: TextDropdownFieldProps<T>) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (dataset.length > 0) {
      setShowDropdown(true);
    } else {
      setShowDropdown(false);
    }
  }, [dataset]);

  // Function to handle the scroll event
  const handleScroll = () => {
    const dropdownElement = dropdownRef.current;
    if (
      dropdownElement &&
      dropdownElement.scrollTop + dropdownElement.clientHeight ===
        dropdownElement.scrollHeight &&
      !loading
    ) {
      // If the user is at the bottom and no loader is visible, call loadMore
      loadMore();
    }
  };

  return (
    <FormField
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FormItem className="grow">
          <FormLabel
            className={`text-base font-normal ${
              fieldState?.error?.message ? "text-danger" : ""
            }`}
          >
            {label}
          </FormLabel>
          <FormControl>
            <div className="relative">
              <Input
                type="text"
                autoComplete="one-time-code"
                value={field.value} // Reflect query as input value
                onChange={field.onChange}
                placeholder={placeholder}
                size="lg"
                radius="sm"
                className={cn("w-full", className)}
                isDisabled={disabled}
                variant="bordered"
              />
              {!!showDropdown && (
                <div
                  ref={dropdownRef}
                  className={`absolute z-50 mt-1 w-full bg-white border border-gray-300 rounded-sm shadow scrollbar-hide ${
                    dataset.length > 4 ? "h-40 overflow-y-auto" : "max-h-40"
                  }`}
                  style={{
                    backgroundColor: "white",
                    boxShadow: "0px 4px 6px rgba(0, 0, 0, 0.1)", // Elevation effect
                  }}
                  onScroll={handleScroll} // Attach the scroll event
                >
                  {dataset.map((option) => (
                    <div
                      key={option.Id}
                      onClick={() => {
                        handleSelect(option.Id);
                        setShowDropdown(false); // Close the dropdown
                      }}
                      className="px-4 py-2 cursor-pointer hover:bg-gray-100 hover:text-black transition duration-200"
                    >
                      {option.Cust_Name} - {option.Relation_Name} -{" "}
                      {option.Village}
                    </div>
                  ))}
                  {loading && (
                    <div className="px-4 py-2  flex w-full items-center">
                      <Spinner size="md" color="primary" />
                    </div>
                  )}
                </div>
              )}
            </div>
          </FormControl>
          <FormMessage className="text-danger text-sm font-normal" />
        </FormItem>
      )}
    />
  );
};

export default TextDropdownField;
