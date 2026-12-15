import { useState } from 'react';
import ImageViewer from '../../../components/ui/ImageViewer';
import { formatDateVN } from '../../../lib/format';

const caption = (photo) =>
  [photo.task?.title, photo.task?.completedAt && `xong ngày ${formatDateVN(photo.task.completedAt)}`].filter(Boolean).join(', ');

// DESIGN.md mục 5.4: lưới 2 cột trên điện thoại, 3–4 cột trên máy tính, bấm thì phóng to.
export default function PhotoGrid({ photos }) {
  const [viewing, setViewing] = useState(null);
  const images = photos.map((p) => ({ src: p.fileUrl, alt: caption(p) || p.fileName, caption: caption(p) }));

  return (
    <>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 md:gap-3">
        {photos.map((photo, i) => (
          <li key={photo.id} className="min-w-0">
            <button
              type="button"
              onClick={() => setViewing(i)}
              aria-label={`Phóng to ảnh: ${images[i].alt}`}
              className="block w-full overflow-hidden rounded-md border border-border"
            >
              <img src={photo.fileUrl} alt="" loading="lazy" className="aspect-4/3 w-full bg-subtle object-cover" />
            </button>
            <p className="mt-1 truncate text-sm text-text-secondary">{photo.task?.title}</p>
          </li>
        ))}
      </ul>
      <ImageViewer images={images} index={viewing} onChange={setViewing} onClose={() => setViewing(null)} />
    </>
  );
}
