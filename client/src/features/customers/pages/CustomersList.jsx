import { useState } from 'react';
import { Contact, Search, Trash2, UserPlus } from 'lucide-react';
import Button from '../../../components/ui/Button';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import Input from '../../../components/ui/Input';
import PageHeader from '../../../components/ui/PageHeader';
import Pagination from '../../../components/ui/Pagination';
import Table from '../../../components/ui/Table';
import useAuthStore from '../../../stores/useAuthStore';
import useSearchParamState from '../../../lib/use-search-param-state';
import CustomerForm from '../components/CustomerForm';
import { useCustomers, useDeleteCustomer } from '../hooks/useCustomers';

const PAGE_SIZE = 20;

export default function CustomersList() {
  const role = useAuthStore((state) => state.user?.role);
  const canEdit = role === 'ADMIN' || role === 'MANAGER';
  const [form, setForm] = useState({ open: false, customer: null });
  const [deleting, setDeleting] = useState(null);
  const [pageParam, setPage] = useSearchParamState('page', '1');
  const [search, setSearch] = useSearchParamState('search', '');
  const page = Number(pageParam) || 1;

  const query = useCustomers({ page, limit: PAGE_SIZE, search });
  const deleteCustomer = useDeleteCustomer();

  const submitSearch = (e) => {
    e.preventDefault();
    setSearch(new FormData(e.currentTarget).get('search').trim());
    setPage(null);
  };

  const openCreate = () => setForm({ open: true, customer: null });
  const closeForm = () => setForm({ open: false, customer: null });

  const columns = [
    {
      key: 'name',
      header: 'Khách hàng',
      render: (c) => (
        <div className="min-w-0 py-2">
          <p className="truncate font-medium text-text">{c.name}</p>
          {c.address && <p className="max-w-md truncate text-xs text-text-secondary">{c.address}</p>}
        </div>
      ),
    },
    { key: 'phone', header: 'Số điện thoại', width: 'w-40', render: (c) => <span className="tabular-nums">{c.phone || '—'}</span> },
    { key: 'email', header: 'Email', width: 'w-64', render: (c) => c.email || '—' },
    { key: 'idNumber', header: 'CCCD / MST', width: 'w-40', render: (c) => <span className="tabular-nums">{c.idNumber || '—'}</span> },
  ];

  return (
    <div>
      <PageHeader
        title="Khách hàng"
        description="Bên ký hợp đồng. Một khách có thể có nhiều dự án."
        actions={canEdit && <Button icon={UserPlus} onClick={openCreate}>Thêm khách hàng</Button>}
      />

      <form key={search} role="search" onSubmit={submitSearch} className="mb-4 md:w-80">
        <Input
          name="search"
          type="search"
          label="Tìm khách hàng"
          icon={Search}
          defaultValue={search}
          placeholder="Tên, số điện thoại hoặc email…"
        />
      </form>

      <Table
        caption="Danh sách khách hàng"
        columns={columns}
        data={query.data?.customers ?? []}
        loading={query.isLoading}
        error={query.isError ? 'Không tải được danh sách khách hàng. Kiểm tra kết nối rồi thử lại.' : null}
        onRetry={query.refetch}
        onRowClick={canEdit ? (c) => setForm({ open: true, customer: c }) : undefined}
        rowActions={
          canEdit
            ? (c) => (
                <Button
                  variant="ghost"
                  size="sm"
                  icon={Trash2}
                  aria-label={`Xoá khách hàng ${c.name}`}
                  title="Xoá khách hàng"
                  onClick={() => setDeleting(c)}
                />
              )
            : undefined
        }
        empty={
          search
            ? { icon: Contact, title: 'Không có khách hàng khớp từ khoá', description: 'Thử tìm theo số điện thoại hoặc một phần của tên.' }
            : {
                icon: Contact,
                title: 'Chưa có khách hàng nào',
                description: 'Thêm khách hàng để gắn vào dự án và in lên hợp đồng.',
                action: canEdit && <Button icon={UserPlus} onClick={openCreate}>Thêm khách hàng</Button>,
              }
        }
        mobileItem={(c) => (
          <div className="min-w-0">
            <p className="truncate font-medium text-text">{c.name}</p>
            <p className="truncate text-sm text-text-secondary tabular-nums">{[c.phone, c.email].filter(Boolean).join(' · ') || 'Chưa có liên hệ'}</p>
          </div>
        )}
      />

      <Pagination page={page} totalPages={query.data?.totalPages} total={query.data?.total} onChange={(p) => setPage(String(p))} />

      <CustomerForm isOpen={form.open} customer={form.customer} onClose={closeForm} onDelete={setDeleting} />

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() =>
          deleteCustomer.mutate(deleting.id, {
            onSuccess: () => {
              setDeleting(null);
              closeForm();
            },
          })
        }
        loading={deleteCustomer.isPending}
        tone="danger"
        title={`Xoá khách hàng "${deleting?.name ?? ''}"?`}
        description="Chỉ xoá được khách chưa gắn với dự án nào. Khách đang có dự án thì hệ thống sẽ từ chối."
        confirmLabel="Xoá khách hàng"
      />
    </div>
  );
}
