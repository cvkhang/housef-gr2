
import { useEffect, useState } from 'react';
import Button from '../../../components/ui/Button';
import Drawer from '../../../components/ui/Drawer';
import Field from '../../../components/ui/Field';
import Input from '../../../components/ui/Input';
import ProgressBar from '../../../components/ui/ProgressBar';
import Textarea from '../../../components/ui/Textarea';
import { submitWarrantyRequest } from '../api/warranty-api';
import { useWarrantyMutation } from '../hooks/use-warranty';

export default function WarrantyRequestForm({ projectId, onClose, onSaved }) {
  const [fields, setFields] = useState({ title: '', location: '', description: '' });
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(0);
  const request = useWarrantyMutation(projectId, (payload) => submitWarrantyRequest(projectId, payload, setProgress));
  const dirty = Object.values(fields).some(Boolean) || Boolean(photo);
  const change = (key, value) => setFields((previous) => ({ ...previous, [key]: value }));

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const choosePhoto = (event) => {
    const file = event.target.files?.[0] ?? null;
    setError(null);
    if (file && (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024)) {
      event.target.value = '';
      setError('Chọn ảnh JPG, PNG hoặc WEBP tối đa 10 MB.');
      setPhoto(null);
      setPreview(null);
      return;
    }
    setPhoto(file);
    setPreview(file ? URL.createObjectURL(file) : null);
  };

  return (
    <Drawer open title="Gửi yêu cầu bảo hành" onClose={() => { if (!request.isPending) onClose(); }} dirty={dirty && !request.isPending}
      footer={<Button type="submit" form="warranty-request" loading={request.isPending}>Gửi yêu cầu</Button>}>
      <form id="warranty-request" className="space-y-4" onSubmit={(event) => {
        event.preventDefault();
        if (!photo) {
          setError('Thêm ảnh để HouseF kiểm tra sự cố.');
          return;
        }
        setProgress(0);
        request.mutate({ fields, photo }, { onSuccess: onSaved });
      }}>
        <Input label="Tiêu đề" required maxLength={200} value={fields.title}
          onChange={(event) => change('title', event.target.value)} placeholder="Ví dụ: Cánh tủ bếp đóng không khít…" />
        <Input label="Vị trí gặp lỗi" required maxLength={200} value={fields.location}
          onChange={(event) => change('location', event.target.value)} placeholder="Ví dụ: Tủ bếp dưới, cạnh bồn rửa…" />
        <Textarea label="Mô tả sự cố" required maxLength={4000} value={fields.description}
          onChange={(event) => change('description', event.target.value)} />
        <Field label="Ảnh sự cố" required hint="JPG, PNG hoặc WEBP, tối đa 10 MB." error={error}>
          {({ id, describedBy, invalid }) => (
            <input id={id} type="file" required accept="image/jpeg,image/png,image/webp" aria-describedby={describedBy}
              aria-invalid={invalid || undefined} onChange={choosePhoto}
              className="w-full text-sm text-text-secondary file:mr-3 file:h-11 file:rounded-md file:border file:border-input file:bg-surface file:px-3 file:text-sm file:font-medium file:text-text md:file:h-9" />
          )}
        </Field>
        {preview && <img src={preview} alt="Ảnh sự cố xem trước" className="max-h-48 rounded-md object-contain" />}
        {request.isPending && <ProgressBar value={progress} label="Tiến độ tải ảnh" />}
      </form>
    </Drawer>
  );
}
