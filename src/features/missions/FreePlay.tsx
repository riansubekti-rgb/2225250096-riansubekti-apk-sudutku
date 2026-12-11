import { useState } from 'react';
import { AngleFigure } from '../../figure2d/AngleFigure';
import { partnerAngle, type Relation } from '../../domain/geometry/relation';
import { logEvent } from '../../data/log';

/** Setelah misi selesai, siswa boleh mengubah sudutnya untuk melihat "bagaimana kalau…". */
export function FreePlay({ relation, start, missionId }: { relation: Relation; start: number; missionId: string }) {
  const [a, setA] = useState(start);
  const b = partnerAngle(relation, a);
  return (
    <div className="card flex flex-col gap-1 p-3">
      <p className="font-bold">🎮 Main bebas: bagaimana kalau sudutnya diubah?</p>
      <p className="text-sm text-ink-muted">Geser titik bulat pada gambar.</p>
      <AngleFigure
        spec={
          relation === 'vertical'
            ? { type: relation, a, labels: [`${a}°`, `${b}°`, '', ''], highlight: [0, 1] }
            : { type: relation, a, labels: [`${a}°`, `${b}°`] }
        }
        onChange={setA}
        onChangeEnd={(v) => void logEvent('mission_freeplay', { missionId, a: v })}
      />
      <p className="text-center text-xl font-bold tabular-nums">
        {relation === 'vertical' ? `${a}° = ${b}°` : `${a}° + ${b}° = ${a + b}°`}
      </p>
    </div>
  );
}
