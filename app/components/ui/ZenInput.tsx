"use client";

import { clsx } from "clsx";
import { forwardRef } from "react";

/**
 * ZenInput — Flynn.dude Form Input
 * Per UI.md §5: bg-grid-dark, border-circuit, cyan focus ring
 * Labels: JetBrains Mono 400, 0.58rem, uppercase, tracked
 */

interface ZenInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

interface ZenTextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const ZenInput = forwardRef<HTMLInputElement, ZenInputProps>(
  ({ label, error, className, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <div>
        {label && (
          <label htmlFor={inputId} className="text-label block mb-1.5">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={clsx(
            "w-full px-3 py-2.5",
            "bg-grid-dark border border-circuit rounded-md",
            "text-beam text-body font-mono",
            "placeholder:text-muted/50",
            "focus:outline-none focus:border-flynn focus:ring-1 focus:ring-flynn/40",
            "transition-colors duration-200",
            error && "border-red-500/50 focus:border-red-500 focus:ring-red-500/40",
            className
          )}
          {...props}
        />
        {error && (
          <p className="mt-1 text-label text-red-400">{error}</p>
        )}
      </div>
    );
  }
);
ZenInput.displayName = "ZenInput";

export const ZenTextarea = forwardRef<HTMLTextAreaElement, ZenTextareaProps>(
  ({ label, error, className, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <div>
        {label && (
          <label htmlFor={inputId} className="text-label block mb-1.5">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          className={clsx(
            "w-full px-3 py-2.5",
            "bg-grid-dark border border-circuit rounded-md",
            "text-beam text-body font-mono",
            "placeholder:text-muted/50",
            "focus:outline-none focus:border-flynn focus:ring-1 focus:ring-flynn/40",
            "transition-colors duration-200 resize-none",
            error && "border-red-500/50 focus:border-red-500 focus:ring-red-500/40",
            className
          )}
          {...props}
        />
        {error && (
          <p className="mt-1 text-label text-red-400">{error}</p>
        )}
      </div>
    );
  }
);
ZenTextarea.displayName = "ZenTextarea";

export function ZenFileInput({
  label,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  return (
    <div>
      {label && (
        <span className="text-label block mb-1.5">{label}</span>
      )}
      <input
        type="file"
        className={clsx(
          "w-full text-body text-muted font-mono",
          "file:mr-3 file:py-2 file:px-4",
          "file:rounded-md file:border file:border-circuit",
          "file:bg-grid-dark file:text-muted file:text-label file:uppercase file:font-display file:font-bold",
          "hover:file:bg-void hover:file:border-flynn hover:file:text-flynn",
          "file:transition-colors file:duration-200",
          "file:cursor-pointer",
          className
        )}
        {...props}
      />
    </div>
  );
}

export function ZenToggle({
  label,
  name,
  defaultChecked = false,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const inputId = name || label.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className={clsx("flex items-center gap-3", className)}>
      <label
        htmlFor={inputId}
        className="relative inline-flex items-center cursor-pointer"
      >
        <input
          type="checkbox"
          id={inputId}
          name={name}
          defaultChecked={defaultChecked}
          className="sr-only peer"
          {...props}
        />
        <div className="w-11 h-6 bg-grid-dark border border-circuit rounded-full peer peer-checked:bg-flynn/20 peer-checked:border-flynn transition-all duration-200">
          <div className="w-4 h-4 bg-muted rounded-full absolute top-1 left-1 peer-checked:translate-x-5 peer-checked:bg-flynn transition-all duration-200"></div>
        </div>
      </label>
      <label htmlFor={inputId} className="text-label cursor-pointer select-none">
        {label}
      </label>
    </div>
  );
}

interface ZenSelectProps {
  name: string;
  label?: string;
  defaultValue?: string;
  options: { value: string; label: string }[];
  error?: string;
  className?: string;
}

export function ZenSelect({
  name,
  label,
  defaultValue,
  options,
  error,
  className,
}: ZenSelectProps) {
  const selectId = name || label?.toLowerCase().replace(/\s+/g, "-");

  return (
    <div>
      {label && (
        <label htmlFor={selectId} className="text-label block mb-1.5">
          {label}
        </label>
      )}
      <select
        id={selectId}
        name={name}
        defaultValue={defaultValue}
        className={clsx(
          "w-full px-3 py-2.5",
          "bg-grid-dark border border-circuit rounded-md",
          "text-beam text-body font-mono",
          "focus:outline-none focus:border-flynn focus:ring-1 focus:ring-flynn/40",
          "transition-colors duration-200",
          "cursor-pointer appearance-none",
          error && "border-red-500/50 focus:border-red-500 focus:ring-red-500/40",
          className
        )}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && (
        <p className="mt-1 text-label text-red-400">{error}</p>
      )}
    </div>
  );
}

interface ZenCheckboxGroupProps {
  name: string;
  label?: string;
  options: { value: string; label: string }[];
  defaultValues?: string[];
  className?: string;
}

export function ZenCheckboxGroup({
  name,
  label,
  options,
  defaultValues = [],
  className,
}: ZenCheckboxGroupProps) {
  return (
    <div className={className}>
      {label && (
        <span className="text-label block mb-2">{label}</span>
      )}
      <div className="flex flex-wrap gap-3">
        {options.map((opt) => {
          const checkId = `${name}-${opt.value.toLowerCase().replace(/\s+/g, "-")}`;
          return (
            <label
              key={opt.value}
              htmlFor={checkId}
              className="flex items-center gap-2 cursor-pointer group"
            >
              <input
                type="checkbox"
                id={checkId}
                name={name}
                value={opt.value}
                defaultChecked={defaultValues.includes(opt.value)}
                className="sr-only peer"
              />
              <div className="w-4 h-4 border border-circuit rounded bg-grid-dark peer-checked:bg-flynn/20 peer-checked:border-flynn transition-all duration-200 flex items-center justify-center">
                <svg
                  className="w-3 h-3 text-flynn opacity-0 peer-checked:opacity-100 transition-opacity"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={3}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <span className="text-label text-muted group-hover:text-beam transition-colors">
                {opt.label}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
