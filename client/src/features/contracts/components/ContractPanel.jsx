import { useState } from 'react';
import { FileSignature, FileText, Lock, Pencil, Plus, Trash2 } from 'lucide-react';
import Button from '../../../components/ui/Button';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import DateInput from '../../../components/ui/DateInput';
import EmptyState from '../../../components/ui/EmptyState';
import Skeleton from '../../../components/ui/Skeleton';
import StatusBadge from '../../../components/ui/StatusBadge';
import Table from '../../../components/ui/Table';
import { CONTRACT_STATUS_LABELS, CONTRACT_STATUS_TONES } from '../../../lib/constants';
import { formatDateVN, formatMoney, formatNumber } from '../../../lib/format';
import useDrawerParam from '../../../lib/use-drawer-param';
import { useDeleteBoqItem, useDeleteContract, useProjectContract, useSignContract } from '../hooks/useContract';
import Badge from '../../../components/ui/Badge';
import BoqItemForm from './BoqItemForm';
import ChangeOrderSection from './ChangeOrderSection';
import ContractForm from './ContractForm';

const OTHER_GROUP = 'Hạng mục khác';
const NEW_ITEM = 'new';

const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// Gom hạng mục theo nhóm, giữ thứ tự nhập. Cộng tiền bằng BigInt (số nguyên đồng) để không sai số.
const groupItems = (items) => {
  const groups = new Map();
  for (const item of items) {
    const name = item.groupName || OTHER_GROUP;
    if (!groups.has(name)) groups.set(name, { name, items: [], subtotal: 0n });
    const group = groups.get(name);
    group.items.push(item);
    if (item.amount !== undefined) group.subtotal += BigInt(item.amount);
  }
  return [...groups.values()];
};

function Summary({ label, value, strong = false }) {
  return (
    <div className="min-w-0">
      <dt className="text-sm text-text-secondary">{label}</dt>
      <dd className={`mt-1 tabular-nums ${strong ? 'text-xl font-semibold text-text' : 'text-base text-text'}`}>{value}</dd>
    </div>
  );
}

export default function ContractPanel({ projectId }) {
  const query = useProjectContract(projectId);
  const [contractFormOpen, setContractFormOpen] = useState(false);

  if (query.isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (query.isError) {
    return (
      <EmptyState
        icon={FileText}
        title="Không tải được hợp đồng"
        description="Kiểm tra kết nối rồi thử lại."
        action={<Button variant="secondary" onClick={() => query.refetch()}>Thử lại</Button>}
      />
    );
  }

  const { contract, permissions } = query.data;

  if (!contract) {
    return (
      <>
        <EmptyState
          icon={FileText}
          title="Dự án chưa có hợp đồng"
          description={
            permissions.canManage
              ? 'Lập hợp đồng nháp rồi nhập dự toán. Khi ký, giá trị hợp đồng được chốt theo tổng dự toán.'
              : 'Trưởng hoặc Phó dự án sẽ lập hợp đồng và dự toán.'
          }
          action={permissions.canManage && <Button icon={Plus} onClick={() => setContractFormOpen(true)}>Lập hợp đồng</Button>}
        />
        <ContractForm isOpen={contractFormOpen} onClose={() => setContractFormOpen(false)} projectId={projectId} />
      </>
    );
  }

  return <ContractDetail projectId={projectId} contract={contract} />;
}

function ContractDetail({ projectId, contract }) {
  const { permissions } = contract;
  const isDraft = contract.status === 'DRAFT';
  const canEditItems = isDraft && permissions.canManage;
  const showMoney = permissions.canViewFinance;

  const itemDrawer = useDrawerParam('boqItem');
  const [contractFormOpen, setContractFormOpen] = useState(false);
  const [signOpen, setSignOpen] = useState(false);
  const [signedDate, setSignedDate] = useState(todayIso);
  const [deletingItem, setDeletingItem] = useState(null);
  const [deleteContractOpen, setDeleteContractOpen] = useState(false);

  const sign = useSignContract(projectId);
  const deleteItem = useDeleteBoqItem(projectId);
  const deleteContract = useDeleteContract(projectId);

  const groups = groupItems(contract.items);
  const editingItem = itemDrawer.id === NEW_ITEM ? null : contract.items.find((i) => String(i.id) === itemDrawer.id);
  const itemDrawerOpen = canEditItems && itemDrawer.isOpen && (itemDrawer.id === NEW_ITEM || Boolean(editingItem));
  const changeTotal = showMoney && !isDraft ? BigInt(contract.currentValue) - BigInt(contract.originalValue) : 0n;

  const columns = [
    {
      key: 'name',
      header: 'Hạng mục',
      render: (i) => (
        <div className="min-w-0 py-2">
          <p className="flex min-w-0 items-center gap-2 text-text">
            <span className="truncate">{i.name}</span>
            {i.changeOrder && <Badge>{i.changeOrder.code}</Badge>}
          </p>
          {i.notes && <p className="max-w-md truncate text-xs text-text-secondary">{i.notes}</p>}
        </div>
      ),
    },
    { key: 'unit', header: 'ĐVT', width: 'w-20' },
    { key: 'quantity', header: 'Khối lượng', width: 'w-28', numeric: true, render: (i) => formatNumber(i.quantity) },
    ...(showMoney
      ? [
          { key: 'unitPrice', header: 'Đơn giá (₫)', width: 'w-36', numeric: true, render: (i) => formatNumber(i.unitPrice) },
          { key: 'amount', header: 'Thành tiền (₫)', width: 'w-40', numeric: true, render: (i) => formatNumber(i.amount) },
        ]
      : []),
  ];

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-md border border-border bg-surface p-4 md:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold text-text">Hợp đồng {contract.code}</h2>
              <StatusBadge tone={CONTRACT_STATUS_TONES[contract.status]}>{CONTRACT_STATUS_LABELS[contract.status]}</StatusBadge>
            </div>
            <p className="mt-1 text-sm text-text-secondary">
              {isDraft
                ? 'Đang nháp: dự toán còn sửa được. Khi ký, giá trị hợp đồng được chốt theo tổng dự toán.'
                : `Ký ngày ${formatDateVN(contract.signedDate)}${contract.signer ? ` · ${contract.signer.fullName} ghi nhận` : ''}`}
            </p>
          </div>
          {permissions.canManage && (
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" icon={Pencil} onClick={() => setContractFormOpen(true)}>
                Sửa hợp đồng
              </Button>
              {isDraft && (
                <Button variant="ghost" icon={Trash2} aria-label="Xoá hợp đồng nháp" title="Xoá hợp đồng nháp" onClick={() => setDeleteContractOpen(true)} />
              )}
              {isDraft && permissions.canSign && (
                <Button icon={FileSignature} disabled={contract.items.length === 0} onClick={() => setSignOpen(true)}>
                  Ký hợp đồng {formatMoney(contract.estimateTotal)}
                </Button>
              )}
            </div>
          )}
        </div>

        {showMoney && (
          <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-3">
            {isDraft ? (
              <Summary label="Tổng dự toán" value={formatMoney(contract.estimateTotal)} strong />
            ) : (
              <>
                <Summary label="Giá trị ký" value={formatMoney(contract.originalValue)} />
                <Summary label="Phát sinh đã duyệt" value={formatMoney(changeTotal.toString())} />
                <Summary label="Giá trị hiện tại" value={formatMoney(contract.currentValue)} strong />
              </>
            )}
          </dl>
        )}
        {contract.notes && permissions.canManage && (
          <p className="mt-4 border-t border-border pt-4 text-sm whitespace-pre-wrap text-text-secondary">{contract.notes}</p>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-text">Dự toán</h2>
            {!isDraft && (
              <p className="mt-1 flex items-start gap-1 text-sm text-text-secondary">
                <Lock size={14} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0" />
                Dự toán lúc ký đã khoá. Thay đổi khối lượng hay đơn giá thì lập phiếu phát sinh.
              </p>
            )}
          </div>
          {canEditItems && (
            <Button variant="secondary" icon={Plus} onClick={() => itemDrawer.open(NEW_ITEM)}>
              Thêm hạng mục
            </Button>
          )}
        </div>

        {groups.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="Chưa có hạng mục nào"
            description="Nhập từng hạng mục với đơn vị tính, khối lượng và đơn giá. Thành tiền tự tính."
            action={canEditItems && <Button icon={Plus} onClick={() => itemDrawer.open(NEW_ITEM)}>Thêm hạng mục</Button>}
          />
        ) : (
          groups.map((group) => (
            <div key={group.name} className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold text-text">{group.name}</h3>
              <Table
                caption={`Hạng mục dự toán: ${group.name}`}
                columns={columns}
                data={group.items}
                footer={showMoney ? { name: `Cộng ${group.name.toLowerCase()}`, amount: formatNumber(group.subtotal.toString()) } : undefined}
                onRowClick={canEditItems ? (i) => itemDrawer.open(String(i.id)) : undefined}
                rowActions={
                  canEditItems
                    ? (i) => (
                        <Button variant="ghost" size="sm" icon={Trash2} aria-label={`Xoá hạng mục ${i.name}`} title="Xoá hạng mục" onClick={() => setDeletingItem(i)} />
                      )
                    : undefined
                }
                mobileItem={(i) => (
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 text-text">
                        {i.name}
                        {i.changeOrder && <Badge>{i.changeOrder.code}</Badge>}
                      </p>
                      <p className="text-sm text-text-secondary tabular-nums">
                        {formatNumber(i.quantity)} {i.unit}
                        {showMoney && ` × ${formatNumber(i.unitPrice)}`}
                      </p>
                    </div>
                    {showMoney && <p className="shrink-0 font-medium text-text tabular-nums">{formatNumber(i.amount)}</p>}
                  </div>
                )}
              />
            </div>
          ))
        )}
      </section>

      {!isDraft && <ChangeOrderSection contract={contract} />}

      <ContractForm isOpen={contractFormOpen} onClose={() => setContractFormOpen(false)} projectId={projectId} contract={contract} />

      <BoqItemForm
        isOpen={itemDrawerOpen}
        onClose={itemDrawer.close}
        onDelete={setDeletingItem}
        projectId={projectId}
        contractId={contract.id}
        item={editingItem}
        groupNames={groups.map((g) => g.name).filter((name) => name !== OTHER_GROUP)}
      />

      <ConfirmDialog
        open={signOpen}
        onClose={() => setSignOpen(false)}
        onConfirm={() => sign.mutate({ id: contract.id, signedDate }, { onSuccess: () => setSignOpen(false) })}
        loading={sign.isPending}
        title={`Ký hợp đồng ${contract.code}?`}
        description={`Giá trị hợp đồng được chốt ở ${formatMoney(contract.estimateTotal)} theo ${contract.items.length} hạng mục. Sau khi ký, dự toán gốc bị khoá; mọi thay đổi phải lập phiếu phát sinh và được khách duyệt.`}
        confirmLabel={`Ký hợp đồng ${formatMoney(contract.estimateTotal)}`}
      >
        <DateInput label="Ngày ký" required value={signedDate} onChange={setSignedDate} max={todayIso()} />
      </ConfirmDialog>

      <ConfirmDialog
        open={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={() =>
          deleteItem.mutate(deletingItem.id, {
            onSuccess: () => {
              setDeletingItem(null);
              itemDrawer.close();
            },
          })
        }
        loading={deleteItem.isPending}
        tone="danger"
        title={`Xoá hạng mục "${deletingItem?.name ?? ''}"?`}
        description="Hạng mục bị gỡ khỏi dự toán nháp, tổng dự toán tính lại ngay."
        confirmLabel="Xoá hạng mục"
      />

      <ConfirmDialog
        open={deleteContractOpen}
        onClose={() => setDeleteContractOpen(false)}
        onConfirm={() => deleteContract.mutate(contract.id, { onSuccess: () => setDeleteContractOpen(false) })}
        loading={deleteContract.isPending}
        tone="danger"
        title={`Xoá hợp đồng nháp ${contract.code}?`}
        description={`Hợp đồng và ${contract.items.length} hạng mục dự toán bị xoá. Chỉ hợp đồng chưa ký mới xoá được.`}
        confirmLabel="Xoá hợp đồng nháp"
      />
    </div>
  );
}
