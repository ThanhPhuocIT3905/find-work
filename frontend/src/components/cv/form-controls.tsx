"use client";

import type { ReactNode } from "react";

interface FieldProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  children: ReactNode;
  className?: string;
}

export function Field({
  id,
  label,
  required,
  hint,
  children,
  className,
}: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="cl-label">
        {label}
        {required ? <span className="ml-0.5 text-rose-500">*</span> : null}
      </label>
      {children}
      {hint ? <p className="mt-1 text-[11px] text-muted">{hint}</p> : null}
    </div>
  );
}

interface TextInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  maxLength?: number;
  required?: boolean;
  hint?: string;
  className?: string;
  disabled?: boolean;
}

export function TextInput({
  id,
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  maxLength,
  required,
  hint,
  className,
  disabled,
}: TextInputProps) {
  return (
    <Field
      id={id}
      label={label}
      required={required}
      hint={hint}
      className={className}
    >
      <input
        id={id}
        type={type}
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="cl-input disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted"
      />
    </Field>
  );
}

interface TextAreaProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
  required?: boolean;
  hint?: string;
  className?: string;
}

export function TextArea({
  id,
  label,
  value,
  onChange,
  placeholder,
  rows = 4,
  maxLength,
  required,
  hint,
  className,
}: TextAreaProps) {
  return (
    <Field
      id={id}
      label={label}
      required={required}
      hint={hint}
      className={className}
    >
      <textarea
        id={id}
        rows={rows}
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="cl-input resize-y"
      />
      {maxLength ? (
        <p className="mt-1 text-right text-[11px] text-muted">
          {value.length}/{maxLength}
        </p>
      ) : null}
    </Field>
  );
}

interface SelectInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  required?: boolean;
  hint?: string;
  placeholder?: string;
  className?: string;
}

export function SelectInput({
  id,
  label,
  value,
  onChange,
  options,
  required,
  hint,
  placeholder,
  className,
}: SelectInputProps) {
  return (
    <Field
      id={id}
      label={label}
      required={required}
      hint={hint}
      className={className}
    >
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="cl-input"
      >
        {placeholder ? <option value="">{placeholder}</option> : null}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}
