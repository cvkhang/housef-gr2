
import { useEffect, useState } from 'react';
import Button from '../../../components/ui/Button';
import DateInput from '../../../components/ui/DateInput';
import Drawer from '../../../components/ui/Drawer';
import Field from '../../../components/ui/Field';
import Input from '../../../components/ui/Input';
import Pagination from '../../../components/ui/Pagination';
import ProgressBar from '../../../components/ui/ProgressBar';
import Select from '../../../components/ui/Select';
import { SkeletonText } from '../../../components/ui/Skeleton';
import Textarea from '../../../components/ui/Textarea';
import { createMaterial } from '../api/material-api';
import { useMaterialItems, useMaterialMutation } from '../hooks/use-materials';

export default function MaterialForm({ projectId, onClose, onSaved }) {
  const [fields, setFields] = useState({ name: '', specification: '', quantity: '', unit: '', neededOn: null, note: '' });
  const [item, setItem] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [photoError, setPhotoError] = useState(null);
  const [page, setPage] = useState(1);
  const [progress, setProgress] = useState(0);
  const query = useMaterialItems(projectId, { page, limit: 20 });
  const create = useMaterialMutation(projectId, (payload) => createMaterial(projectId, payload, setProgress));
  const dirty = Object.values(fields).some(Boolean) || Boolean(item || photo);
  const change = (key, value) => setFields((previous) => ({ ...previous, [key]: value }));

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const options = (query.data?.items ?? []).map(({ id, name, groupName }) => ({
    value: String(id), label: groupName ? groupName + ' · ' + name : name,
  }));
  if (item && !options.some(({ value }) => value === item.value)) options.unshift(item);

  const choosePhoto = (event) => {
    const file = event.target.files?.[0] ?? null;
    setPhotoError(null);
    if (file && (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024)) {
      event.target.value = '';
      setPhotoError('Chọn ảnh JPG, PNG hoặc WEBP tối đa 10 MB.');
      setPhoto(null);
      setPreview(null);
      return;
    }
    setPhoto(file);
    setPreview(file ? URL.createObjectURL(file) : null);
  };

  return (
    <Drawer open onClose={() => { if (!create.isPending) onClose(); }} title="Đề xuất vật tư" dirty={dirty && !create.isPending}
      footer={<Button type="submit" form="material-form" loading={create.isPending} disabled={!item || !fields.neededOn || Boolean(photoError)}>Gửi đề xuất</Button>}>
      <form id="material-form" className="space-y-4" onSubmit={(event) => {
        event.preventDefault();
        if (!item || !fields.neededOn) return;
        setProgress(0);
        create.mutate({ fields: { ...fields, boqItemId: item.value }, photo }, { onSuccess: onSaved });
      }}>
        {query.isPending ? <SkeletonText lines={2} /> : query.isError ? (
          <Button variant="secondary" onClick={() => query.refetch()}>Thử tải lại hạng mục</Button>
        ) : (
          <>
            <Select label="Hạng mục" required placeholder="Chọn hạng mục" options={options} value={item?.value ?? ''}
              onChange={(event) => setItem(options.find(({ value }) => value === event.target.value))} />
            <Pagination page={page} totalPages={query.data.totalPages} total={query.data.total} onChange={setPage} />
          </>
        )}
        <Input label="Tên vật tư" required maxLength={200} value={fields.name} onChange={(event) => change('name', event.target.value)} />
        <Input label="Quy cách" maxLength={300} value={fields.specification} onChange={(event) => change('specification', event.target.value)} />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Số lượng" type="number" min="0.01" max="9999999999.99" step="0.01" required
            value={fields.quantity} onChange={(event) => change('quantity', event.target.value)} />
          <Input label="Đơn vị" required maxLength={20} value={fields.unit} onChange={(event) => change('unit', event.target.value)} />
        </div>
        <DateInput label="Ngày cần" required value={fields.neededOn} onChange={(value) => change('neededOn', value)} />
        <Textarea label="Ghi chú" maxLength={2000} value={fields.note} onChange={(event) => change('note', event.target.value)} />
        <Field label="Ảnh vật tư" hint="JPG, PNG hoặc WEBP, tối đa 10 MB." error={photoError}>
          {({ id, describedBy, invalid }) => (
            <input id={id} aria-describedby={describedBy} aria-invalid={invalid || undefined} type="file"
              accept="image/jpeg,image/png,image/webp" onChange={choosePhoto}
              className="w-full text-sm text-text-secondary file:mr-3 file:h-11 file:cursor-pointer file:rounded-md file:border file:border-input file:bg-surface file:px-3 file:text-sm file:font-medium file:text-text md:file:h-9" />
          )}
        </Field>
        {preview && <img src={preview} alt="Ảnh vật tư xem trước" className="max-h-48 rounded-md object-contain" />}
        {photo && create.isPending && <ProgressBar value={progress} label="Tiến độ tải ảnh" />}
      </form>
    </Drawer>
  );
}
