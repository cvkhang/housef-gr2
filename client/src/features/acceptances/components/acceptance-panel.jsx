
import { useState } from 'react';
import Button from '../../../components/ui/Button';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import Drawer from '../../../components/ui/Drawer';
import Input from '../../../components/ui/Input';
import Pagination from '../../../components/ui/Pagination';
import { SkeletonText } from '../../../components/ui/Skeleton';
import Textarea from '../../../components/ui/Textarea';
import useSearchParamState from '../../../lib/use-search-param-state';
import { useProjectTasks } from '../../tasks/hooks/useTasks';
import { saveAcceptance, submitAcceptance } from '../api/acceptance-api';
import { useAcceptance, useAcceptanceMutation } from '../hooks/use-acceptances';
import { AcceptanceBadge, AcceptanceDetails, AcceptancePdfButton } from './acceptance-details';
import AcceptanceList from './acceptance-list';

export default function AcceptancePanel({ projectId, canManage }) {
  const [id, setId] = useSearchParamState('acceptance');
  const close = () => setId(null);
  return (
    <>
      <AcceptanceList projectId={projectId} canManage={canManage} onOpen={setId} onCreate={() => setId('new')} />
      {id === 'new' && canManage && <AcceptanceForm projectId={projectId} onClose={close} onSaved={(record) => setId(String(record.id))} />}
      {id && id !== 'new' && <AcceptanceDrawer key={id} projectId={projectId} id={id} canManage={canManage} onClose={close} />}
    </>
  );
}

function AcceptanceDrawer({ projectId, id, canManage, onClose }) {
  const [editing, setEditing] = useState(false);
  const [sending, setSending] = useState(false);
  const query = useAcceptance(projectId, id, false);
  const submit = useAcceptanceMutation(projectId, () => submitAcceptance(projectId, id));
  const record = query.data;
  const editable = canManage && ['DRAFT', 'CHANGES_REQUESTED'].includes(record?.status);
  if (editing && editable) {
    return <AcceptanceForm projectId={projectId} record={record} onClose={() => setEditing(false)} onSaved={() => setEditing(false)} />;
  }

  return (
    <>
      <Drawer open onClose={onClose} title={record?.title ?? 'Phiếu nghiệm thu'}
        status={record && <AcceptanceBadge status={record.status} />}
        footer={editable ? (
          <>
            <Button variant="secondary" onClick={() => setEditing(true)}>Sửa phiếu</Button>
            <Button onClick={() => setSending(true)}>Gửi khách nghiệm thu</Button>
          </>
        ) : record?.status === 'CONFIRMED' ? <AcceptancePdfButton projectId={projectId} id={id} portal={false} /> : null}>
        {query.isPending ? <SkeletonText lines={4} /> : query.isError ? (
          <Button variant="secondary" onClick={() => query.refetch()}>Thử tải lại phiếu</Button>
        ) : <AcceptanceDetails record={record} />}
      </Drawer>
      {sending && <ConfirmDialog open title="Gửi phiếu cho khách?" description="Khách sẽ thấy phạm vi nghiệm thu trên cổng."
        confirmLabel="Gửi khách nghiệm thu" loading={submit.isPending} onClose={() => setSending(false)}
        onConfirm={() => submit.mutate(undefined, { onSuccess: () => setSending(false) })} />}
    </>
  );
}

function AcceptanceForm({ projectId, record, onClose, onSaved }) {
  const [title, setTitle] = useState(record?.title ?? '');
  const [description, setDescription] = useState(record?.description ?? '');
  const [selected, setSelected] = useState(record?.tasks ?? []);
  const [page, setPage] = useState(1);
  const tasks = useProjectTasks(projectId, { page, limit: 20, status: 'DONE' });
  const save = useAcceptanceMutation(projectId, (fields) => saveAcceptance(projectId, record?.id, fields));
  const changed = title !== (record?.title ?? '') || description !== (record?.description ?? '')
    || selected.map(({ id }) => id).sort().join(',') !== (record?.tasks ?? []).map(({ id }) => id).sort().join(',');

  const toggle = (task) => {
    setSelected((previous) => previous.some(({ id }) => id === task.id)
      ? previous.filter(({ id }) => id !== task.id)
      : [...previous, { id: task.id, title: task.title }]);
  };

  return (
    <Drawer open onClose={onClose} dirty={changed} title={record ? 'Sửa phiếu nghiệm thu' : 'Lập phiếu nghiệm thu'}
      footer={<Button type="submit" form="acceptance-form" disabled={selected.length === 0} loading={save.isPending}>Lưu phiếu</Button>}>
      <form id="acceptance-form" className="space-y-4" onSubmit={(event) => {
        event.preventDefault();
        save.mutate({ title, description, taskIds: selected.map(({ id }) => id) }, { onSuccess: onSaved });
      }}>
        <Input label="Tên phiếu" required maxLength={200} value={title} onChange={(event) => setTitle(event.target.value)} />
        <Textarea label="Nội dung nghiệm thu" maxLength={4000} value={description} onChange={(event) => setDescription(event.target.value)} />
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Công việc đã hoàn thành · đã chọn {selected.length}</legend>
          {tasks.isPending ? <SkeletonText lines={3} /> : tasks.isError ? (
            <Button variant="secondary" onClick={() => tasks.refetch()}>Thử tải lại công việc</Button>
          ) : (
            <>
              {tasks.data.data.tasks.length === 0 && <p className="text-sm text-text-secondary">Chưa có công việc đã hoàn thành.</p>}
              {tasks.data.data.tasks.map((task) => {
                const checked = selected.some(({ id }) => id === task.id);
                return (
                  <label key={task.id} className="flex min-h-11 items-center gap-3 border-b border-border text-sm">
                    <input type="checkbox" checked={checked} onChange={() => toggle(task)}
                      disabled={!checked && selected.length >= 100} className="size-4 accent-brand" />
                    {task.title}
                  </label>
                );
              })}
              <Pagination page={page} totalPages={tasks.data.data.totalPages} total={tasks.data.data.total} onChange={setPage} />
            </>
          )}
        </fieldset>
        {selected.length > 0 && (
          <ul className="space-y-1">
            {selected.map((task) => <li key={task.id}>
              <Button variant="ghost" className="max-w-full" title={task.title} onClick={() => toggle(task)}>
                <span className="truncate">Bỏ chọn {task.title}</span>
              </Button>
            </li>)}
          </ul>
        )}
      </form>
    </Drawer>
  );
}
