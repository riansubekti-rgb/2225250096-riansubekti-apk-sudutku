/**
 * Daftar pilihan jawaban. Setelah diperiksa (`reveal`), pilihan benar diberi ✓ dan pilihan salah ✗
 * — selalu dengan simbol, bukan warna saja.
 */
export function Choice({
  label,
  options,
  value,
  onChange,
  answer,
  reveal = false,
}: {
  label: string;
  options: string[];
  value: number | null;
  onChange: (i: number) => void;
  answer?: number;
  reveal?: boolean;
}) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 font-bold">{label}</legend>
      {options.map((o, i) => {
        const chosen = value === i;
        const mark = reveal && answer !== undefined ? (i === answer ? '✓' : chosen ? '✗' : '') : '';
        return (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={chosen}
            disabled={reveal}
            onClick={() => onChange(i)}
            className={`flex min-h-touch items-center gap-2 rounded-card border-2 px-3 py-2 text-left ${
              chosen ? 'border-accent bg-surface font-bold' : 'border-line bg-surface'
            }`}
          >
            <span className="flex-1">{o}</span>
            {mark && (
              <span aria-label={mark === '✓' ? 'benar' : 'belum tepat'} className="text-lg">
                {mark}
              </span>
            )}
          </button>
        );
      })}
    </fieldset>
  );
}
