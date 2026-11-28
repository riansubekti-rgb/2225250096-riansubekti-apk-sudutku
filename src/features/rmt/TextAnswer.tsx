import { useId } from 'react';

/** Jawaban tertulis singkat siswa (bahasa sendiri, alasan, refleksi). */
export function TextAnswer({
  label,
  value,
  onChange,
  placeholder,
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="font-bold">
        {label}
      </label>
      <textarea
        id={id}
        value={value}
        disabled={disabled}
        maxLength={300}
        rows={2}
        placeholder={placeholder ?? 'Tulis dengan kata-katamu sendiri…'}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-card border-2 border-line bg-bg px-3 py-2 text-base"
      />
    </div>
  );
}
