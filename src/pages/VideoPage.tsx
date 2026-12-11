import { Link, useSearchParams } from 'react-router-dom';
import raw from '../../content/video/lessons.json';
import { LessonsSchema } from '../data/schemas';
import { RelationChip } from '../components/RelationChip';
import { LessonPlayer } from '../features/video/LessonPlayer';

const { lessons } = LessonsSchema.parse(raw);

/** Video Pembelajaran: daftar video, lalu satu video per layar (?v=id). */
export function VideoPage() {
  const [params] = useSearchParams();
  const lesson = lessons.find((l) => l.id === params.get('v'));

  if (lesson) {
    return (
      <div className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">{lesson.title}</h2>
        <LessonPlayer key={lesson.id} lesson={lesson} />
        <Link to="/video" replace className="btn-secondary">
          Video lainnya
        </Link>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {lessons.map((l) => (
        <li key={l.id}>
          <Link to={`/video?v=${l.id}`} className="card flex min-h-touch items-center gap-3">
            <span aria-hidden className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent text-xl text-on-accent">
              ▶
            </span>
            <span className="flex flex-1 flex-col items-start gap-1">
              <span className="font-bold">{l.title}</span>
              <RelationChip relation={l.relation} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
