import { useState } from 'react';
import toast from 'react-hot-toast';
import {
  Check,
  FileText,
  Moon,
  Pencil,
  Plus,
  Search,
  Send,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import useThemeStore from '../../../stores/useThemeStore';
import useSearchParamState from '../../../lib/use-search-param-state';
import { formatMoney, formatNumber } from '../../../lib/format';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import Textarea from '../../../components/ui/Textarea';
import MoneyInput from '../../../components/ui/MoneyInput';
import DateInput from '../../../components/ui/DateInput';
import Table from '../../../components/ui/Table';
import StatusBadge from '../../../components/ui/StatusBadge';
import Badge from '../../../components/ui/Badge';
import Drawer from '../../../components/ui/Drawer';
import useDrawerParam from '../../../lib/use-drawer-param';
import ConfirmDialog from '../../../components/ui/ConfirmDialog';
import ApprovalTimeline from '../../../components/ui/ApprovalTimeline';
import Tabs from '../../../components/ui/Tabs';
import EmptyState from '../../../components/ui/EmptyState';
import Skeleton, { SkeletonText } from '../../../components/ui/Skeleton';

// ---- Dữ liệu mẫu: Căn hộ 3PN Vinhomes Ocean Park – anh Tuấn ----

const BOQ_ITEMS = [
  { id: 1, code: 'HM-01', name: 'Tủ bếp trên acrylic trắng bóng', unit: 'md', qty: 3.2, price: 4_200_000, status: 'Đã duyệt', tone: 'success' },
  { id: 2, code: 'HM-02', name: 'Tủ bếp dưới acrylic, cánh không tay nắm', unit: 'md', qty: 3.6, price: 4_800_000, status: 'Đã duyệt', tone: 'success' },
  { id: 3, code: 'HM-03', name: 'Trần thạch cao phòng khách, khung Vĩnh Tường', unit: 'm²', qty: 28.5, price: 185_000, status: 'Đang thực hiện', tone: 'info' },
  { id: 4, code: 'HM-04', name: 'Sàn gỗ công nghiệp An Cường 12 mm phòng ngủ master', unit: 'm²', qty: 18.4, price: 420_000, status: 'Chờ khách duyệt', tone: 'warning' },
  { id: 5, code: 'HM-05', name: 'Vách ốp gỗ sồi đầu giường kèm đèn hắt LED âm tường, hoàn thiện sơn PU mờ 3 lớp theo bản vẽ TK-07 phiên bản 3', unit: 'm²', qty: 6.8, price: 1_350_000, status: 'Cần sửa lại', tone: 'danger' },
  { id: 6, code: 'HM-06', name: 'Rèm vải chống nắng 2 lớp phòng khách', unit: 'bộ', qty: 2, price: 6_500_000, status: 'Nháp', tone: 'neutral' },
];

const amountOf = (row) => Math.round(row.qty * row.price);
const qtyFormatter = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });

const TIMELINE = [
  { id: 1, actor: 'Trần Minh Hoàng', role: 'Quản lý dự án', action: 'tạo phiếu phát sinh PS-03', at: '2026-12-08T09:12:00', tone: 'neutral' },
  { id: 2, actor: 'Trần Minh Hoàng', role: 'Quản lý dự án', action: 'gửi khách duyệt', at: '2026-12-08T09:20:00', tone: 'info' },
  { id: 3, actor: 'Anh Nguyễn Văn Tuấn', role: 'Khách hàng', action: 'yêu cầu sửa lại', at: '2026-12-09T20:45:00', tone: 'danger', note: 'Đổi gỗ sồi sang gỗ óc chó cho đồng bộ với tủ áo, báo lại giá giúp anh.' },
  { id: 4, actor: 'Trần Minh Hoàng', role: 'Quản lý dự án', action: 'cập nhật đơn giá và gửi lại', at: '2026-12-10T10:05:00', tone: 'info' },
  { id: 5, actor: 'Anh Nguyễn Văn Tuấn', role: 'Khách hàng', action: 'đã duyệt phát sinh 12.500.000 ₫', at: '2026-12-10T21:30:00', tone: 'success' },
];

const STATUS_SAMPLES = [
  ['neutral', ['Nháp', 'Chưa bắt đầu', 'Chưa đến hạn', 'Đã hủy']],
  ['info', ['Đang thực hiện', 'Đã gửi']],
  ['warning', ['Chờ khách duyệt', 'Chờ duyệt', 'Chờ nghiệm thu', 'Sắp đến hạn', 'Thu một phần']],
  ['success', ['Đã duyệt', 'Đã nghiệm thu', 'Đã thu đủ', 'Hoàn thành']],
  ['danger', ['Từ chối', 'Quá hạn', 'Cần sửa lại']],
];

const COLOR_TOKENS = [
  'bg', 'surface', 'subtle', 'border', 'border-strong', 'border-input',
  'text', 'text-secondary', 'text-tertiary',
  'brand', 'brand-hover', 'brand-soft', 'brand-text', 'on-brand',
  'success', 'success-soft', 'warning', 'warning-soft', 'danger', 'danger-soft', 'info', 'info-soft',
];

const SECTIONS = [
  ['mau', 'Màu'],
  ['chu', 'Chữ'],
  ['nut', 'Nút'],
  ['o-nhap', 'Ô nhập'],
  ['trang-thai', 'Trạng thái'],
  ['bang', 'Bảng'],
  ['tabs', 'Tabs'],
  ['panel', 'Panel và xác nhận'],
  ['lich-su', 'Lịch sử duyệt'],
  ['khac', 'Thành phần khác'],
];

export default function DevUiPage() {
  const { theme, setTheme } = useThemeStore();

  return (
    <div className="min-h-screen bg-bg text-text">
      <header className="sticky top-0 z-30 border-b border-border bg-surface">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4 md:px-6">
          <h1 className="truncate text-base font-semibold">HouseF · Bộ component</h1>
          <span className="hidden text-sm text-text-secondary sm:inline">Theo DESIGN.md, chỉ có khi chạy dev</span>
          <div className="ml-auto flex items-center gap-2">
            <Button
              variant="secondary"
              icon={theme === 'dark' ? Sun : Moon}
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              {theme === 'dark' ? 'Giao diện sáng' : 'Giao diện tối'}
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl gap-8 px-4 py-6 md:px-6 md:py-8">
        <nav aria-label="Mục lục" className="sticky top-20 hidden h-fit w-44 shrink-0 lg:block">
          <ul className="flex flex-col gap-0.5">
            {SECTIONS.map(([id, label]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="block rounded-md px-3 py-1.5 text-sm text-text-secondary hover:bg-subtle hover:text-text"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <main className="flex min-w-0 flex-1 flex-col gap-12">
          <ColorsSection />
          <TypeSection />
          <ButtonsSection />
          <InputsSection />
          <StatusSection />
          <TableSection />
          <TabsSection />
          <OverlaySection />
          <Section id="lich-su" title="Lịch sử duyệt" description="Phiếu phát sinh PS-03, mới nhất ở trên. Rê chuột lên thời gian để xem đầy đủ.">
            <div className="max-w-xl rounded-md border border-border bg-surface p-4 md:p-6">
              <ApprovalTimeline items={TIMELINE} />
            </div>
          </Section>
          <OtherSection />
        </main>
      </div>
    </div>
  );
}

function Section({ id, title, description, children }) {
  return (
    <section id={id} className="scroll-mt-20">
      <h2 className="text-xl font-semibold text-text md:text-2xl">{title}</h2>
      {description && <p className="mt-1 text-sm text-text-secondary">{description}</p>}
      <div className="mt-4 flex flex-col gap-6">{children}</div>
    </section>
  );
}

function Group({ title, children, className = '' }) {
  return (
    <div className={className}>
      <h3 className="mb-3 text-sm font-medium text-text-secondary">{title}</h3>
      {children}
    </div>
  );
}

function ColorsSection() {
  return (
    <Section id="mau" title="Màu" description="Khoảng 90% giao diện là xám. Màu brand chỉ dùng cho nút chính, link, mục đang chọn và vòng focus.">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {COLOR_TOKENS.map((token) => (
          <div key={token} className="flex items-center gap-3">
            <span
              className="size-9 shrink-0 rounded-md border border-border"
              style={{ background: `var(--${token})` }}
            />
            <code className="text-xs text-text-secondary">{token}</code>
          </div>
        ))}
      </div>
    </Section>
  );
}

function TypeSection() {
  const rows = [
    ['text-2xl', 'font-semibold', 'Hợp đồng HĐ-2026-018'],
    ['text-xl', 'font-semibold', 'Căn hộ 3PN Vinhomes Ocean Park'],
    ['text-lg', 'font-semibold', 'Hạng mục dự toán'],
    ['text-base', 'font-normal', 'Anh Tuấn đã xác nhận nghiệm thu đợt 2 lúc 21:30 ngày 10/12/2026.'],
    ['text-sm', 'font-normal', 'Nguyễn, trường, ĐÀ NẴNG, Thừa Thiên Huế, quyết toán, phát sinh.'],
    ['text-xs', 'font-medium', 'Chú thích, nhãn phụ, badge. Không có chữ nào nhỏ hơn mức này.'],
  ];
  return (
    <Section id="chu" title="Chữ" description="Be Vietnam Pro 400, 500, 600. Phân cấp bằng độ đậm và màu, không viết hoa toàn bộ.">
      <div className="flex flex-col divide-y divide-border rounded-md border border-border bg-surface">
        {rows.map(([size, weight, sample]) => (
          <div key={size} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-baseline sm:gap-6">
            <code className="w-24 shrink-0 text-xs text-text-tertiary">{size}</code>
            <p className={`${size} ${weight} text-text`}>{sample}</p>
          </div>
        ))}
        <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-baseline sm:gap-6">
          <code className="w-24 shrink-0 text-xs text-text-tertiary">tabular-nums</code>
          <p className="text-sm text-text tabular-nums">
            1.250.000 ₫ · 12.500.000 ₫ · 111.111.111 ₫ · 12,5 m² · 85 % · 24/12/2026
          </p>
        </div>
        <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-baseline sm:gap-6">
          <code className="w-24 shrink-0 text-xs text-text-tertiary">link</code>
          <a href="#bang" className="text-sm text-brand-text underline underline-offset-2 hover:no-underline">
            Xem bảng dự toán
          </a>
        </div>
      </div>
    </Section>
  );
}

function ButtonsSection() {
  return (
    <Section id="nut" title="Nút" description="Mỗi màn hình hoặc panel chỉ một nút chính. Cao 44 px trên điện thoại, 36 px trên máy tính.">
      <Group title="Biến thể">
        <div className="flex flex-wrap items-center gap-3">
          <Button icon={Send}>Gửi khách duyệt</Button>
          <Button variant="secondary" icon={FileText}>Xuất phiếu PDF</Button>
          <Button variant="ghost" icon={Pencil}>Sửa</Button>
          <Button variant="danger" icon={Trash2}>Xóa hạng mục</Button>
        </div>
      </Group>
      <Group title="Trạng thái">
        <div className="flex flex-wrap items-center gap-3">
          <Button loading>Đang gửi khách duyệt</Button>
          <Button variant="secondary" loading>Đang xuất PDF</Button>
          <Button disabled>Duyệt phát sinh 12.500.000 ₫</Button>
          <Button variant="secondary" disabled>Không khả dụng</Button>
        </div>
      </Group>
      <Group title="Chỉ có icon (trong bảng, phải có aria-label và tooltip) · cỡ sm">
        <div className="flex flex-wrap items-center gap-1">
          <Button variant="ghost" size="sm" icon={Pencil} aria-label="Sửa hạng mục" title="Sửa hạng mục" />
          <Button variant="ghost" size="sm" icon={Trash2} aria-label="Xóa hạng mục" title="Xóa hạng mục" />
          <Button variant="secondary" size="sm" icon={Plus}>Thêm dòng</Button>
        </div>
      </Group>
    </Section>
  );
}

function InputsSection() {
  const [money, setMoney] = useState(12_500_000);
  const [date, setDate] = useState('2026-12-24');
  return (
    <Section id="o-nhap" title="Ô nhập" description="Nhãn luôn ở trên. Placeholder chỉ là ví dụ. Lỗi nói cách sửa.">
      <div className="grid max-w-3xl grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
        <Input label="Tên hạng mục" required placeholder="Ví dụ: Tủ bếp trên…" defaultValue="Tủ bếp acrylic" />
        <Input label="Tìm kiếm" icon={Search} placeholder="Tìm theo mã hoặc tên hạng mục…" />
        <Select
          label="Đơn vị tính"
          required
          defaultValue="md"
          options={[
            { value: 'md', label: 'Mét dài (md)' },
            { value: 'm2', label: 'Mét vuông (m²)' },
            { value: 'bo', label: 'Bộ' },
          ]}
        />
        <Select label="Nhóm hạng mục" placeholder="Chọn nhóm…" defaultValue="" hint="Dùng để gom nhóm khi xuất dự toán.">
          <option value="go">Đồ gỗ</option>
          <option value="tran">Trần, vách</option>
          <option value="san">Sàn</option>
        </Select>
        <MoneyInput
          label="Đơn giá"
          required
          value={money}
          onChange={setMoney}
          hint={money ? `Giá trị gửi lên server: ${money}` : 'Gõ số, dấu chấm tự thêm.'}
        />
        <DateInput label="Ngày nghiệm thu dự kiến" value={date} onChange={setDate} hint={date ? `ISO: ${date}` : undefined} />
        <Input label="Khối lượng" required defaultValue="0" error="Khối lượng phải lớn hơn 0." inputClassName="text-right tabular-nums" suffix="m²" />
        <MoneyInput label="Đơn giá" value={null} onChange={() => {}} error="Đơn giá phải lớn hơn 0." />
        <Input label="Mã hợp đồng" defaultValue="HĐ-2026-018" disabled />
        <Textarea
          label="Ghi chú cho khách"
          placeholder="Ví dụ: Thay gỗ sồi bằng gỗ óc chó theo yêu cầu…"
          className="md:col-span-2"
        />
      </div>
    </Section>
  );
}

function StatusSection() {
  return (
    <Section id="trang-thai" title="Trạng thái" description="Badge luôn có chữ. Nền dùng *-soft, chữ và chấm dùng màu đậm.">
      <div className="flex flex-col gap-3">
        {STATUS_SAMPLES.map(([tone, labels]) => (
          <div key={tone} className="flex flex-wrap items-center gap-2">
            <code className="w-20 text-xs text-text-tertiary">{tone}</code>
            {labels.map((label) => (
              <StatusBadge key={label} tone={tone}>{label}</StatusBadge>
            ))}
          </div>
        ))}
      </div>
      <Group title="Badge nhãn (không phải trạng thái)">
        <div className="flex flex-wrap gap-2">
          <Badge>Miền Bắc</Badge>
          <Badge variant="primary">Trưởng dự án</Badge>
          <Badge variant="outline">Thiết kế</Badge>
        </div>
      </Group>
    </Section>
  );
}

const BOQ_COLUMNS = [
  { key: 'code', header: 'Mã', width: 'w-20' },
  { key: 'name', header: 'Hạng mục', sortable: true },
  { key: 'unit', header: 'ĐVT', width: 'w-16' },
  { key: 'qty', header: 'Khối lượng', numeric: true, render: (r) => qtyFormatter.format(r.qty) },
  { key: 'price', header: 'Đơn giá (₫)', numeric: true, sortable: true, render: (r) => formatNumber(r.price) },
  { key: 'amount', header: 'Thành tiền (₫)', numeric: true, sortable: true, render: (r) => formatNumber(amountOf(r)) },
  { key: 'status', header: 'Trạng thái', render: (r) => <StatusBadge tone={r.tone}>{r.status}</StatusBadge> },
];

function TableSection() {
  const [state, setState] = useSearchParamState('tableState', 'data');
  const [sortParam, setSortParam] = useSearchParamState('sort', null);
  const [selected, setSelected] = useState(new Set());

  const sort = sortParam ? { key: sortParam.replace(/^-/, ''), direction: sortParam.startsWith('-') ? 'desc' : 'asc' } : null;
  const valueOf = (row, key) => (key === 'amount' ? amountOf(row) : row[key]);
  const data = [...BOQ_ITEMS].sort((a, b) => {
    if (!sort) return 0;
    const va = valueOf(a, sort.key);
    const vb = valueOf(b, sort.key);
    const cmp = typeof va === 'string' ? va.localeCompare(vb, 'vi') : va - vb;
    return sort.direction === 'asc' ? cmp : -cmp;
  });
  const total = BOQ_ITEMS.reduce((sum, r) => sum + amountOf(r), 0);

  return (
    <Section id="bang" title="Bảng" description="Hạng mục dự toán · Căn hộ 3PN Vinhomes Ocean Park – anh Tuấn. Trạng thái và sắp xếp lưu trên URL.">
      <Tabs
        label="Trạng thái bảng"
        value={state}
        onChange={(v) => setState(v, { replace: true })}
        items={[
          { value: 'data', label: 'Có dữ liệu' },
          { value: 'loading', label: 'Đang tải' },
          { value: 'empty', label: 'Rỗng' },
          { value: 'error', label: 'Lỗi' },
        ]}
      />
      <Table
        caption="Hạng mục dự toán"
        columns={BOQ_COLUMNS}
        data={state === 'empty' ? [] : data}
        loading={state === 'loading'}
        error={state === 'error' ? 'Máy chủ không phản hồi sau 10 giây. Kiểm tra kết nối mạng rồi thử lại.' : null}
        onRetry={() => setState('data', { replace: true })}
        empty={{
          icon: FileText,
          title: 'Chưa có hạng mục nào',
          description: 'Thêm hạng mục đầu tiên để lập dự toán cho hợp đồng này.',
          action: <Button icon={Plus}>Thêm hạng mục</Button>,
        }}
        sort={sort}
        onSortChange={(s) => setSortParam(s.direction === 'desc' ? `-${s.key}` : s.key, { replace: true })}
        footer={{ name: 'Tổng cộng', amount: formatNumber(total) }}
        selectable
        selectedKeys={selected}
        onSelectionChange={setSelected}
        bulkActions={
          <>
            <Button variant="secondary" size="sm" icon={Send}>Gửi khách duyệt</Button>
            <Button variant="ghost" size="sm" icon={Trash2}>Xóa</Button>
          </>
        }
        rowActions={(row) => (
          <>
            <Button variant="ghost" size="sm" icon={Pencil} aria-label={`Sửa ${row.code}`} title="Sửa" />
            <Button variant="ghost" size="sm" icon={Trash2} aria-label={`Xóa ${row.code}`} title="Xóa" />
          </>
        )}
        mobileItem={(row) => (
          <div className="flex flex-col gap-1">
            <div className="flex items-start justify-between gap-3">
              <p className="font-medium text-text">{row.name}</p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <StatusBadge tone={row.tone}>{row.status}</StatusBadge>
              <span className="text-text tabular-nums">{formatMoney(amountOf(row))}</span>
            </div>
            <p className="text-xs text-text-secondary tabular-nums">
              {row.code} · {qtyFormatter.format(row.qty)} {row.unit} × {formatMoney(row.price)}
            </p>
          </div>
        )}
      />
    </Section>
  );
}

function TabsSection() {
  const [tab, setTab] = useState('boq');
  return (
    <Section id="tabs" title="Tabs" description="Gạch chân 2 px màu brand. Dùng phím mũi tên để chuyển.">
      <Tabs
        label="Chi tiết hợp đồng"
        value={tab}
        onChange={setTab}
        items={[
          { value: 'boq', label: 'Hạng mục', count: 6 },
          { value: 'co', label: 'Phát sinh', count: 3 },
          { value: 'pay', label: 'Đợt thanh toán', count: 4 },
          { value: 'acc', label: 'Nghiệm thu' },
          { value: 'docs', label: 'Tài liệu' },
        ]}
      />
    </Section>
  );
}

function OverlaySection() {
  const drawer = useDrawerParam('changeOrder');
  const [dirty, setDirty] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [loading, setLoading] = useState(false);

  const fakeSubmit = (message) => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setConfirm(null);
      toast.success(message);
    }, 900);
  };

  return (
    <Section id="panel" title="Panel và xác nhận" description="Panel trượt để xem, sửa chi tiết. Modal chỉ để xác nhận hành động không hoàn tác được.">
      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" onClick={() => drawer.open(3)}>Mở phiếu phát sinh PS-03</Button>
        <Button variant="secondary" onClick={() => setConfirm('approve')}>Xác nhận duyệt</Button>
        <Button variant="secondary" onClick={() => setConfirm('reject')}>Xác nhận từ chối</Button>
        <Button variant="secondary" onClick={() => setConfirm('delete')}>Xác nhận xóa</Button>
      </div>
      <p className="text-sm text-text-secondary">
        Mở panel thì URL thêm <code className="text-text">?changeOrder=3</code>. Sửa ô ghi chú rồi đóng để thấy hộp hỏi lại.
      </p>

      <Drawer
        open={drawer.isOpen}
        onClose={() => {
          setDirty(false);
          drawer.close();
        }}
        title={`Phiếu phát sinh PS-0${drawer.id ?? ''}`}
        description="Vách ốp đầu giường phòng ngủ master"
        status={<StatusBadge tone="warning">Chờ khách duyệt</StatusBadge>}
        size="lg"
        dirty={dirty}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirm('reject')}>Yêu cầu sửa lại</Button>
            <Button icon={Check} onClick={() => setConfirm('approve')}>Duyệt phát sinh 12.500.000 ₫</Button>
          </>
        }
      >
        <div className="flex flex-col gap-6">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            <div>
              <dt className="text-text-secondary">Giá trị phát sinh</dt>
              <dd className="font-semibold text-text tabular-nums">{formatMoney(12_500_000)}</dd>
            </div>
            <div>
              <dt className="text-text-secondary">Giá trị hợp đồng sau duyệt</dt>
              <dd className="font-semibold text-text tabular-nums">{formatMoney(486_300_000)}</dd>
            </div>
            <div>
              <dt className="text-text-secondary">Người lập</dt>
              <dd className="text-text">Trần Minh Hoàng</dd>
            </div>
            <div>
              <dt className="text-text-secondary">Ngày gửi</dt>
              <dd className="text-text tabular-nums">10/12/2026</dd>
            </div>
          </dl>
          <Textarea label="Ghi chú nội bộ" placeholder="Ví dụ: Đã báo giá gỗ óc chó với xưởng…" onChange={() => setDirty(true)} />
          <ApprovalTimeline items={TIMELINE} />
        </div>
      </Drawer>

      <ConfirmDialog
        open={confirm === 'approve'}
        onClose={() => setConfirm(null)}
        onConfirm={() => fakeSubmit('Đã duyệt phát sinh PS-03. Giá trị hợp đồng mới: 486.300.000 ₫.')}
        title="Duyệt phát sinh 12.500.000 ₫?"
        description="Giá trị hợp đồng sẽ tăng từ 473.800.000 ₫ lên 486.300.000 ₫ và khoản này được cộng vào đợt quyết toán. Thao tác được ghi vào lịch sử duyệt."
        confirmLabel="Duyệt phát sinh 12.500.000 ₫"
        loading={loading}
      />
      <ConfirmDialog
        open={confirm === 'reject'}
        onClose={() => setConfirm(null)}
        onConfirm={(reason) => fakeSubmit(`Đã gửi yêu cầu sửa lại: ${reason}`)}
        title="Yêu cầu sửa lại phiếu PS-03?"
        description="Phiếu quay về trạng thái nháp để quản lý dự án sửa và gửi lại."
        confirmLabel="Gửi yêu cầu sửa lại"
        tone="danger"
        requireReason
        loading={loading}
      />
      <ConfirmDialog
        open={confirm === 'delete'}
        onClose={() => setConfirm(null)}
        onConfirm={() => fakeSubmit('Đã xóa hạng mục HM-06.')}
        title="Xóa hạng mục HM-06?"
        description="Rèm vải chống nắng 2 lớp phòng khách (13.000.000 ₫) sẽ bị xóa khỏi dự toán. Thao tác được ghi vào nhật ký hoạt động."
        confirmLabel="Xóa hạng mục"
        tone="danger"
        loading={loading}
      />
    </Section>
  );
}

function OtherSection() {
  return (
    <Section id="khac" title="Thành phần khác">
      <Group title="Toast · tự tắt sau 4 giây, lỗi thì không tự tắt">
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => toast.success('Đã gửi khách duyệt phiếu PS-03.')}>Toast thành công</Button>
          <Button variant="secondary" onClick={() => toast.error('Không lưu được hạng mục. Đơn giá phải lớn hơn 0.')}>Toast lỗi</Button>
          <Button variant="secondary" onClick={() => toast('Anh Tuấn vừa mở phiếu nghiệm thu đợt 2.')}>Toast thông tin</Button>
        </div>
      </Group>
      <Group title="EmptyState">
        <div className="rounded-md border border-border bg-surface">
          <EmptyState
            icon={FileText}
            title="Chưa có phiếu phát sinh"
            description="Khi khách yêu cầu thay đổi so với hợp đồng, lập phiếu phát sinh để khách duyệt trực tiếp."
            action={<Button icon={Plus}>Lập phiếu phát sinh</Button>}
          />
        </div>
      </Group>
      <Group title="Skeleton">
        <div className="flex max-w-md flex-col gap-3 rounded-md border border-border bg-surface p-4">
          <Skeleton className="h-5 w-1/2" />
          <SkeletonText lines={3} />
        </div>
      </Group>
      <Group title="Icon (Lucide, nét 1,75)">
        <div className="flex items-center gap-4 text-text-secondary">
          {[Send, FileText, Pencil, Trash2, Check, X, Search, Plus].map((Icon, i) => (
            <Icon key={i} size={20} strokeWidth={1.75} aria-hidden="true" />
          ))}
        </div>
      </Group>
    </Section>
  );
}
