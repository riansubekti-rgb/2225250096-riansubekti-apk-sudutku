import { useSpeech } from '../../components/mascot/useSpeech';

/** Tokoh misi berbicara kepada siswa (dibacakan otomatis bila suara menyala; ketuk tokoh untuk mengulang). */
export function StoryBubble({ face, who, text }: { face: string; who: string; text: string }) {
  const voice = useSpeech({ text, auto: true });
  return (
    <div className="flex items-end gap-3">
      <button
        type="button"
        onClick={() => voice.toggle(text)}
        aria-label={voice.speaking ? `Hentikan suara ${who}` : `Dengarkan ${who}`}
        className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-4 border-accent bg-surface text-5xl ${voice.speaking ? 'busu-hop' : ''}`}
      >
        <span aria-hidden>{face}</span>
      </button>
      <div className="mb-2 flex-1 rounded-card rounded-bl-sm border border-line bg-surface px-3 py-2 shadow-sm">
        <p className="text-sm font-bold text-accent">{who}</p>
        <p className="leading-snug">{text}</p>
      </div>
    </div>
  );
}
