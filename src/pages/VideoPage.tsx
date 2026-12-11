import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import raw from '../../content/video/lessons.json';
import { LessonsSchema } from '../data/schemas';
import { AngleFigure } from '../figure2d/AngleFigure';
import { RELATION_LABEL } from '../domain/geometry/relation';
import { sceneFigure } from '../domain/video/timeline';
import { loadWatchedVideos } from '../features/progress/progress';
import { Backdrop } from '../features/video/Backdrop';
import { LessonPlayer } from '../features/video/LessonPlayer';

const { lessons } = LessonsSchema.parse(raw);

/** Video Pembelajaran: daftar episode, lalu satu video per layar (?v=id). */
export function VideoPage() {
  const [params] = useSearchParams();
  const index = lessons.findIndex((l) => l.id === params.get('v'));
  const lesson = lessons[index];
  if (!lesson) return <EpisodeList />;

  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-lg font-bold leading-tight">
        Episode {index + 1}: {lesson.title}
      </h2>
      <LessonPlayer key={lesson.id} lesson={lesson} />
      <Link to="/video" replace className="btn-secondary">
        Episode lainnya
      </Link>
    </div>
  );
}

function EpisodeList() {
  const [watched, setWatched] = useState<Set<string>>(new Set());
  useEffect(() => {
    void loadWatchedVideos().then(setWatched);
  }, []);

  return (
    <ul className="grid grid-cols-1 gap-3 min-[600px]:grid-cols-2">
      {lessons.map((l, i) => {
        const figure = sceneFigure(l.relation, l.scenes[1]!, 1);
        return (
          <li key={l.id}>
            <Link to={`/video?v=${l.id}`} className="card block overflow-hidden p-0">
              {/* sampul: adegan kedua episode itu */}
              <div aria-hidden className="relative mx-auto max-w-[420px]">
                <Backdrop theme={l.theme} a={figure.a} t={0.5} dim={false} />
                <div className="relative">
                  <AngleFigure spec={figure} />
                </div>
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-accent text-2xl text-on-accent shadow-lg">▶</span>
                </span>
              </div>
              <span className="block px-4 py-3">
                <span className="block text-lg font-bold leading-tight">
                  Episode {i + 1}: {l.title}
                </span>
                <span className="block text-sm text-ink-muted">
                  Sudut {RELATION_LABEL[l.relation].toLowerCase()} · ±2 menit{watched.has(l.id) ? ' · ✓ sudah ditonton' : ''}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
