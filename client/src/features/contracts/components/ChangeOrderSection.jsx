import { useState } from 'react';
import { FilePlus2, FileText } from 'lucide-react';
import Button from '../../../components/ui/Button';
import EmptyState from '../../../components/ui/EmptyState';
import Pagination from '../../../components/ui/Pagination';
import Skeleton from '../../../components/ui/Skeleton';
import StatusBadge from '../../../components/ui/StatusBadge';
import Table from '../../../components/ui/Table';
import { CHANGE_ORDER_STATUS_LABELS, CHANGE_ORDER_STATUS_TONES } from '../../../lib/constants';
import { formatDateVN, formatMoney } from '../../../lib/format';
import useDrawerParam from '../../../lib/use-drawer-param';
import { useChangeOrders } from '../hooks/useChangeOrders';
import ChangeOrderDrawer from './ChangeOrderDrawer';
import ChangeOrderForm from './ChangeOrderForm';

// Danh sách phiếu phát sinh của hợp đồng đã ký, mở chi tiết bằng ?changeOrder=id.
export default function ChangeOrderSection({ contract }) {
  const { permissions } = contract;
  const showMoney = permissions.canViewFinance;
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const drawer = useDrawerParam('changeOrder');
  const query = useChangeOrders(contract.id, page);

  const columns = [
    { key: 'code', header: 'Mã phiếu', width: 'w-24', render: (o) => <span className="font-medium text-text">{o.code}</span> },
    { key: 'title', header: 'Nội dung', render: (o) => <span className="block truncate">{o.title}</span> },
    {
      key: 'status',
      header: 'Trạng thái',
      width: 'w-40',
      render: (o) => <StatusBadge tone={CHANGE_ORDER_STATUS_TONES[o.status]}>{CHANGE_ORDER_STATUS_LABELS[o.status]}</StatusBadge>,
    },
    { key: 'createdAt', header: 'Ngày lập', width: 'w-28', render: (o) => <span className="tabular-nums">{formatDateVN(o.createdAt)}</span> },
    ...(showMoney ? [{ key: 'totalAmount', header: 'Tổng phiếu', width: 'w-40', numeric: true, render: (o) => formatMoney(o.totalAmount) }] : []),
  ];

  const data = query.data;

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-text">Phát sinh</h2>
          <p className="mt-1 text-sm text-text-secondary">Phiếu được khách duyệt thì cộng vào giá trị hợp đồng và thêm dòng vào dự toán.</p>
        </div>
        {permissions.canManage && (
          <Button variant="secondary" icon={FilePlus2} onClick={() => setFormOpen(true)}>
            Lập phiếu phát sinh
          </Button>
        )}
      </div>

      {query.isLoading ? (
        <Skeleton className="h-32 w-full" />
      ) : !data || data.changeOrders.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="Chưa có phiếu phát sinh"
          description="Khi khách muốn thêm, bớt hay đổi hạng mục, lập phiếu phát sinh rồi gửi khách duyệt."
        />
      ) : (
        <>
          <Table
            caption="Phiếu phát sinh của hợp đồng"
            columns={columns}
            data={data.changeOrders}
            onRowClick={(o) => drawer.open(String(o.id))}
            mobileItem={(o) => (
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-text">
                    <span className="font-medium">{o.code}</span> · {o.title}
                  </p>
                  <div className="mt-1">
                    <StatusBadge tone={CHANGE_ORDER_STATUS_TONES[o.status]}>{CHANGE_ORDER_STATUS_LABELS[o.status]}</StatusBadge>
                  </div>
                </div>
                {showMoney && <p className="shrink-0 font-medium text-text tabular-nums">{formatMoney(o.totalAmount)}</p>}
              </div>
            )}
          />
          <Pagination page={page} totalPages={data.totalPages} total={data.total} onChange={setPage} />
        </>
      )}

      <ChangeOrderForm isOpen={formOpen} onClose={() => setFormOpen(false)} contractId={contract.id} boqItems={contract.items} />
      <ChangeOrderDrawer orderId={drawer.id} onClose={drawer.close} contract={contract} />
    </section>
  );
}
