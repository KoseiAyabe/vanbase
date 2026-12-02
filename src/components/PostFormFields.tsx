import type { ReactNode } from "react";

// Building blocks for the post forms, so every field looks and behaves the same

const FIELD_BASE =
  "rounded-xl border bg-white text-base text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-[var(--accent-strong)] focus:ring-2 focus:ring-[var(--accent-strong)]/10 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60";

const CHECKBOX_LABEL =
  "flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 shadow-sm transition hover:border-[var(--accent-strong)]/60";

const CHECKBOX =
  "h-4 w-4 rounded border-gray-300 text-[var(--accent-strong)] focus:ring-[var(--accent-strong)]";

/**
 * Classes for text inputs and text areas; the border turns red when the field has an error.
 * Compact is the small number box next to a label (the rent contract period).
 */
export function inputClass(hasError = false, compact = false): string {
  const size = compact ? "w-20 px-3 py-2" : "w-full px-4 py-3";
  return `${FIELD_BASE} ${size} ${hasError ? "border-red-400" : "border-gray-200"}`;
}

type FormFieldProps = {
  label: string;
  required?: boolean;
  // Replaces the default "必須" / "任意" note
  note?: string;
  error?: string;
  children: ReactNode;
};

/** A label with its required or optional note, the input, and the error message */
export function FormField({
  label,
  required = false,
  note,
  error,
  children,
}: FormFieldProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
        <span>{label}</span>
        <span
          className={required ? "text-[var(--accent-strong)]" : "text-gray-400"}
        >
          ({note ?? (required ? "必須" : "任意")})
        </span>
      </div>
      {children}
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}

type SelectInputProps = {
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  hasError?: boolean;
  disabled?: boolean;
};

export function SelectInput({
  value,
  options,
  onChange,
  hasError = false,
  disabled,
}: SelectInputProps) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={`${inputClass(hasError)} font-medium transition`}
      disabled={disabled}
    >
      <option value="">選択してください</option>
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}

type AmountInputProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hasError?: boolean;
  disabled?: boolean;
};

/** A number input in Canadian dollars */
export function AmountInput({
  value,
  onChange,
  placeholder,
  hasError = false,
  disabled,
}: AmountInputProps) {
  return (
    <div className="relative">
      <input
        type="number"
        inputMode="decimal"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`${inputClass(hasError)} pr-16`}
        placeholder={placeholder}
        disabled={disabled}
      />
      <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-semibold text-gray-400">
        CAD
      </span>
    </div>
  );
}

type CheckboxGroupProps = {
  options: readonly string[];
  selected: string[];
  onChange: (selected: string[]) => void;
  disabled?: boolean;
  // Extra checkboxes placed in the same grid (the rent contract period)
  children?: ReactNode;
};

/** A two-column grid of checkboxes */
export function CheckboxGroup({
  options,
  selected,
  onChange,
  disabled,
  children,
}: CheckboxGroupProps) {
  const toggle = (option: string) =>
    onChange(
      selected.includes(option)
        ? selected.filter((item) => item !== option)
        : [...selected, option],
    );

  return (
    <div className="grid grid-cols-2 gap-3">
      {options.map((option) => (
        <Checkbox
          key={option}
          label={option}
          checked={selected.includes(option)}
          onChange={() => toggle(option)}
          disabled={disabled}
        />
      ))}
      {children}
    </div>
  );
}

type CheckboxProps = {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
};

export function Checkbox({
  label,
  checked,
  onChange,
  disabled,
}: CheckboxProps) {
  return (
    <label className={CHECKBOX_LABEL}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className={CHECKBOX}
        disabled={disabled}
      />
      <span>{label}</span>
    </label>
  );
}
