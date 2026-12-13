import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import imageCompression from 'browser-image-compression';
import toast from 'react-hot-toast';
import { Camera, File, Trash2, Upload } from 'lucide-react';
import Button from '../../../components/ui/Button';
import Drawer from '../../../components/ui/Drawer';
import ProgressBar from '../../../components/ui/ProgressBar';
import { taskApi } from '../api/taskApi';

const COMPRESS_OPTIONS = { maxSizeMB: 2, maxWidthOrHeight: 1920, useWebWorker: true };

// Ảnh chụp ngoài công trường thường 5–10 MB: nén trước khi gửi để mạng yếu vẫn tải được.
const compress = async (file) => {
  if (!file.type.startsWith('image/')) return file;
  try {
    return await imageCompression(file, COMPRESS_OPTIONS);
  } catch {
    return file;
  }
};

/**
 * Gửi minh chứng (DESIGN.md mục 5.3): mở thẳng camera, xem trước ảnh, hiện tiến trình tải.
 * Gửi xong công việc chuyển sang "Chờ duyệt".
 */
export default function EvidenceUploadDrawer({ isOpen, onClose, taskId }) {
  const queryClient = useQueryClient();
  const [items, setItems] = useState([]); // [{ file, name, url }]
  const [progress, setProgress] = useState(0);
  const [isCompressing, setIsCompressing] = useState(false);

  const reset = () => {
    items.forEach((item) => item.url && URL.revokeObjectURL(item.url));
    setItems([]);
    setProgress(0);
  };

  const submit = useMutation({
    mutationFn: async () => {
      await taskApi.uploadEvidence(taskId, items.map((i) => i.file), setProgress);
      await taskApi.updateTaskStatus(taskId, 'PENDING_REVIEW');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Đã gửi minh chứng, công việc chuyển sang chờ duyệt');
      reset();
      onClose();
    },
  });

  const close = () => {
    if (submit.isPending) return;
    reset();
    onClose();
  };

  const addFiles = async (event) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (files.length === 0) return;
    setIsCompressing(true);
    const processed = await Promise.all(files.map(compress));
    setItems((prev) => [
      ...prev,
      ...processed.map((file, i) => ({
        file,
        name: files[i].name,
        url: file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
      })),
    ]);
    setIsCompressing(false);
  };

  const removeAt = (index) => {
    setItems((prev) => {
      if (prev[index].url) URL.revokeObjectURL(prev[index].url);
      return prev.filter((_, i) => i !== index);
    });
  };

  const busy = submit.isPending || isCompressing;
  const pickerClass =
    'relative flex h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed border-border-strong text-sm font-medium text-text hover:bg-subtle focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand';

  return (
    <Drawer
      open={isOpen}
      onClose={close}
      title="Gửi minh chứng"
      description="Chụp ảnh hiện trường hoặc chọn ảnh có sẵn. Gửi xong quản lý sẽ duyệt."
      dirty={items.length > 0 && !submit.isPending}
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={submit.isPending}>
            Hủy
          </Button>
          <Button onClick={() => submit.mutate()} loading={submit.isPending} disabled={items.length === 0 || isCompressing}>
            {items.length > 0 ? `Gửi ${items.length} ảnh để duyệt` : 'Gửi để duyệt'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-2 gap-3">
          <label className={pickerClass}>
            <Camera size={24} strokeWidth={1.75} aria-hidden="true" className="text-text-secondary" />
            Chụp ảnh
            <input type="file" accept="image/*" capture="environment" multiple onChange={addFiles} disabled={busy} className="sr-only" />
          </label>
          <label className={pickerClass}>
            <Upload size={24} strokeWidth={1.75} aria-hidden="true" className="text-text-secondary" />
            Chọn tệp
            <input type="file" multiple onChange={addFiles} disabled={busy} className="sr-only" />
          </label>
        </div>

        {isCompressing && <p className="text-sm text-text-secondary">Đang nén ảnh…</p>}

        {items.length > 0 && (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {items.map((item, i) => (
              <li key={item.url ?? `${item.name}-${i}`} className="relative overflow-hidden rounded-md border border-border">
                {item.url ? (
                  <img src={item.url} alt={item.name} className="aspect-square w-full object-cover" />
                ) : (
                  <div className="flex aspect-square flex-col items-center justify-center gap-2 bg-subtle p-2 text-center">
                    <File size={24} strokeWidth={1.75} aria-hidden="true" className="text-text-secondary" />
                    <span className="line-clamp-2 text-xs text-text-secondary">{item.name}</span>
                  </div>
                )}
                <div className="absolute top-1 right-1 rounded-md bg-surface">
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={Trash2}
                    aria-label={`Bỏ ${item.name}`}
                    title="Bỏ ảnh này"
                    disabled={submit.isPending}
                    onClick={() => removeAt(i)}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}

        {submit.isPending && (
          <div>
            <p className="mb-2 text-sm text-text">Đang tải lên…</p>
            <ProgressBar value={progress} label="Tiến trình tải lên" />
          </div>
        )}
      </div>
    </Drawer>
  );
}
