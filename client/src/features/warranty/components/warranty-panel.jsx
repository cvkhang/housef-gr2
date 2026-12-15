
import { ClipboardList, Eye } from 'lucide-react';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import Pagination from '../../../components/ui/Pagination';
import Table from '../../../components/ui/Table';
import { formatDateVN } from '../../../lib/format';
import useSearchParamState from '../../../lib/use-search-param-state';
import { useWarranty } from '../hooks/use-warranty';
import WarrantyDrawer, { WarrantyBadge } from './warranty-drawer';
import WarrantyHandover from './warranty-handover';
import WarrantyRequestForm from './warranty-request-form';

export default function WarrantyPanel({ projectId, portal = false, members = [] }) {
  const [selected, setSelected] = useSearchParamState('warranty');
  const [pageValue, setPage] = useSearchParamState('warrantyPage', '1');
  const page = Math.max(1, Number(pageValue) || 1);
  const query = useWarranty(projectId, portal, { page, limit: 20 });
  const { data } = query;
  const close = () => setSelected(null);
  const open = ({ id }) => setSelected(String(id));
  const canOpen = data?.canManage && !data.handover;
  const canSubmit = portal && Boolean(data?.handover);
  const columns = [
    { key: 'title', header: 'Yêu cầu' },
    { key: 'location', header: 'Vị trí gặp lỗi' },
    { key: 'createdAt', header: 'Ngày gửi', render: ({ createdAt }) => formatDateVN(createdAt) },
    { key: 'status', header: 'Trạng thái', render: ({ status }) => <WarrantyBadge status={status} /> },
  ];

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {portal ? <h1 className="text-xl font-semibold md:text-2xl">Bảo hành</h1> : <h2 className="text-lg font-semibold">Bảo hành</h2>}
        {canOpen && <Button onClick={() => setSelected('handover')}>Chọn mốc bàn giao</Button>}
        {canSubmit && <Button onClick={() => setSelected('new')}>Gửi yêu cầu bảo hành</Button>}
      </div>
      {data?.handover && (
        <Card>
          <p className="text-sm text-text-secondary">Bàn giao ngày <time className="tabular-nums">{formatDateVN(data.handover.confirmedAt)}</time></p>
          <p>{data.handover.title}</p>
        </Card>
      )}
      <Table caption="Yêu cầu bảo hành" columns={columns} data={data?.requests} loading={query.isPending}
        error={query.isError ? 'Chưa tải được yêu cầu bảo hành' : null} onRetry={() => query.refetch()}
        rowActions={(row) => <Button variant="ghost" icon={Eye} aria-label={'Xem yêu cầu ' + row.title} onClick={() => open(row)} />}
        empty={{ icon: ClipboardList, title: data?.handover ? 'Chưa có yêu cầu bảo hành' : 'Bảo hành chưa mở',
          description: data?.handover ? undefined : 'Yêu cầu bảo hành được tiếp nhận sau khi dự án đã bàn giao.' }}
        mobileItem={(row) => (
          <button type="button" className="block min-h-11 w-full text-left" onClick={() => open(row)}>
            <span className="flex flex-wrap items-center justify-between gap-2">
              <span className="wrap-break-word font-medium">{row.title}</span>
              <WarrantyBadge status={row.status} />
            </span>
            <span className="block wrap-break-word text-sm text-text-secondary">{row.location} · {formatDateVN(row.createdAt)}</span>
          </button>
        )} />
      <Pagination page={page} totalPages={data?.totalPages} total={data?.total} onChange={(next) => setPage(String(next))} />
      {selected === 'handover' && canOpen && <WarrantyHandover projectId={projectId} onClose={close} />}
      {selected === 'new' && canSubmit && <WarrantyRequestForm projectId={projectId} onClose={close} onSaved={open} />}
      {selected && !['new', 'handover'].includes(selected) && (
        <WarrantyDrawer key={selected} projectId={projectId} id={selected} portal={portal} members={members} onClose={close} />
      )}
    </section>
  );
}
