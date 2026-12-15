
import { useState } from 'react';
import { Link } from 'react-router-dom';
import ApprovalTimeline from '../../../components/ui/ApprovalTimeline';
import Button from '../../../components/ui/Button';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import DateInput from '../../../components/ui/DateInput';
import Drawer from '../../../components/ui/Drawer';
import Pagination from '../../../components/ui/Pagination';
import Select from '../../../components/ui/Select';
import { SkeletonText } from '../../../components/ui/Skeleton';
import StatusBadge from '../../../components/ui/StatusBadge';
import { WARRANTY_STATUS } from '../../../lib/constants';
import { formatDateVN } from '../../../lib/format';
import { respondWarranty } from '../api/warranty-api';
import { useWarrantyMutation, useWarrantyRequest } from '../hooks/use-warranty';

const actions = {
  CREATE: { action: 'gửi yêu cầu', tone: 'info' },
  ASSIGN: { action: 'đã giao việc sửa chữa', tone: 'info' },
  REJECT: { action: 'từ chối yêu cầu', tone: 'danger' },
  RETURN_TO_QUEUE: { action: 'hủy công việc và đưa yêu cầu về chờ tiếp nhận', tone: 'warning' },
  RESOLVE: { action: 'duyệt kết quả sửa chữa', tone: 'success' },
};

export function WarrantyBadge({ status }) {
  const { label, tone } = WARRANTY_STATUS[status];
  return <StatusBadge tone={tone}>{label}</StatusBadge>;
}

export default function WarrantyDrawer({ projectId, id, portal, members, onClose }) {
  const [page, setPage] = useState(1);
  const [action, setAction] = useState(null);
  const query = useWarrantyRequest(projectId, id, portal, { page, limit: 20 });
  const response = useWarrantyMutation(projectId, ({ action: choice, ...fields }) => respondWarranty(projectId, id, choice, fields));
  const request = query.data?.request;
  const canRespond = query.data?.canManage && request?.status === 'PENDING';
  const reset = () => setAction(null);
  const onError = (error) => { if (error.response?.status === 409) reset(); };

  if (canRespond && action === 'assign') {
    return <WarrantyAssignment members={members} onClose={reset} pending={response.isPending}
      submit={(fields) => response.mutate({ action, ...fields }, { onSuccess: reset, onError })} />;
  }

  return (
    <>
      <Drawer open onClose={onClose} title={request?.title ?? 'Yêu cầu bảo hành'} status={request && <WarrantyBadge status={request.status} />}
        footer={canRespond ? (
          <>
            <Button variant="secondary" onClick={() => setAction('reject')}>Từ chối</Button>
            <Button onClick={() => setAction('assign')}>Giao việc sửa chữa</Button>
          </>
        ) : null}>
        {query.isPending ? <SkeletonText lines={4} /> : query.isError ? (
          <Button variant="secondary" onClick={() => query.refetch()}>Thử tải lại yêu cầu</Button>
        ) : (
          <div className="space-y-4">
            <dl className="grid grid-cols-2 gap-3">
              <div>
                <dt className="text-sm text-text-secondary">Vị trí gặp lỗi</dt>
                <dd className="wrap-break-word">{request.location}</dd>
              </div>
              <div>
                <dt className="text-sm text-text-secondary">Ngày gửi</dt>
                <dd className="tabular-nums">{formatDateVN(request.createdAt)}</dd>
              </div>
              {(request.dueDate || request.task?.dueDate) && (
                <div>
                  <dt className="text-sm text-text-secondary">Hạn xử lý</dt>
                  <dd className="tabular-nums">{formatDateVN(request.dueDate ?? request.task.dueDate)}</dd>
                </div>
              )}
            </dl>
            <p className="wrap-break-word whitespace-pre-wrap">{request.description}</p>
            {request.fileUrl && (
              <a href={request.fileUrl} target="_blank" rel="noreferrer" aria-label="Mở ảnh sự cố">
                <img src={request.fileUrl} alt="Ảnh sự cố khách gửi" className="max-h-56 max-w-full rounded-md object-contain" />
              </a>
            )}
            {request.task && <Link to={'/tasks/' + request.task.id}
              className="flex min-h-11 items-center text-sm text-brand-text hover:underline">Mở công việc sửa chữa</Link>}
            <ApprovalTimeline title="Lịch sử xử lý" items={query.data.history.map((event) => ({ ...event, ...actions[event.action] }))} />
            <Pagination page={page} totalPages={query.data.historyPages} total={query.data.historyTotal} onChange={setPage} />
          </div>
        )}
      </Drawer>
      {canRespond && action === 'reject' && (
        <ConfirmDialog open title="Từ chối yêu cầu bảo hành?" description="Khách sẽ thấy lý do trên phiếu."
          confirmLabel="Từ chối yêu cầu" tone="danger" requireReason reasonPlaceholder="Ví dụ: Hạng mục đã hết hạn bảo hành theo hợp đồng…"
          loading={response.isPending} onClose={reset}
          onConfirm={(note) => response.mutate({ action, note }, { onSuccess: reset, onError })} />
      )}
    </>
  );
}

function WarrantyAssignment({ members, onClose, pending, submit }) {
  const [assigneeId, setAssignee] = useState('');
  const [dueDate, setDueDate] = useState(null);
  const workers = members.filter(({ roleInProject, user }) => roleInProject === 'WORKER' && ['STAFF', 'MANAGER'].includes(user?.role))
    .map(({ user }) => ({ value: String(user.id), label: user.fullName }));

  return (
    <Drawer open title="Giao việc sửa chữa" onClose={() => { if (!pending) onClose(); }} dirty={Boolean(assigneeId || dueDate) && !pending}
      footer={<Button type="submit" form="warranty-assignment" disabled={!assigneeId || !dueDate} loading={pending}>Giao việc</Button>}>
      <form id="warranty-assignment" className="space-y-4" onSubmit={(event) => {
        event.preventDefault();
        if (assigneeId && dueDate) submit({ assigneeId: Number(assigneeId), dueDate });
      }}>
        <Select label="Thợ thực hiện" required placeholder="Chọn thợ" options={workers} value={assigneeId}
          hint={workers.length === 0 ? 'Thêm thành viên có vai trò Thợ vào dự án để giao việc.' : undefined}
          onChange={(event) => setAssignee(event.target.value)} />
        <DateInput label="Hạn xử lý" required value={dueDate} onChange={setDueDate} />
      </form>
    </Drawer>
  );
}
