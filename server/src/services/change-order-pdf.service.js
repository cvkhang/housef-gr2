import { ActivityLog, ChangeOrder, ChangeOrderItem, Contract, Customer, Project, User } from '../models/index.js'
import AppError from '../utils/app-error.js'
import { moneyToWords } from '../utils/money-words.js'
import { CUSTOMER_VISIBLE_STATUSES } from './change-order.service.js'
import { assertCanViewProject, assertCustomerOwnsProject, canViewFinance } from '../utils/project-auth.js'
import { renderPdf } from './pdf.service.js'

const STATUS_TEXT = {
  DRAFT: 'Bản nháp, chưa gửi khách',
  PENDING_CUSTOMER: 'Đang chờ khách duyệt',
  APPROVED: 'Khách đã duyệt',
  REJECTED: 'Khách đã từ chối',
  CANCELLED: 'Phiếu đã hủy',
}

// Giờ in trên phiếu theo giờ Việt Nam, không phụ thuộc múi giờ của máy chủ.
const TIME_ZONE = 'Asia/Ho_Chi_Minh'
const dateFormat = new Intl.DateTimeFormat('vi-VN', { timeZone: TIME_ZONE, day: '2-digit', month: '2-digit', year: 'numeric' })
const dateTimeFormat = new Intl.DateTimeFormat('vi-VN', {
  timeZone: TIME_ZONE, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false,
})
const moneyFormat = new Intl.NumberFormat('vi-VN')
const quantityFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 })

const formatDate = (value) => (value ? dateFormat.format(new Date(value)) : '')
const formatDateTime = (value) => dateTimeFormat.format(new Date(value))
// Tiền là DECIMAL dạng chuỗi số nguyên đồng: định dạng bằng BigInt để không qua số thực.
const formatMoney = (value) => moneyFormat.format(BigInt(value))
// Ngày chỉ có ngày (DATEONLY) dạng 'yyyy-MM-dd': đảo chuỗi, tránh lệch múi giờ khi tạo Date.
const formatDateOnly = (value) => (value ? value.split('-').reverse().join('/') : '')

// Tên file chỉ dùng chữ không dấu, số và gạch ngang để header Content-Disposition an toàn.
const asciiName = (text) =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'D').replace(/[^A-Za-z0-9-]+/g, '-')

const loadPdfData = async (id, user) => {
  const order = await ChangeOrder.findByPk(id, {
    include: [
      { model: User, as: 'creator', attributes: ['fullName'] },
      {
        model: Contract,
        as: 'contract',
        attributes: ['id', 'projectId', 'code', 'signedDate', 'currentValue'],
        include: [
          {
            model: Project,
            as: 'project',
            attributes: ['name', 'address'],
            include: [{ model: Customer, as: 'customer', attributes: ['name', 'phone', 'address'] }],
          },
        ],
      },
    ],
  })
  if (!order) throw new AppError(404, 'Không tìm thấy phiếu phát sinh', 'CHANGE_ORDER_NOT_FOUND')
  if (user.role === 'CUSTOMER') {
    // Khách chỉ in phiếu của dự án mình và đã gửi cho mình.
    await assertCustomerOwnsProject(order.contract.projectId, user)
    if (!CUSTOMER_VISIBLE_STATUSES.includes(order.status)) {
      throw new AppError(404, 'Không tìm thấy phiếu phát sinh', 'CHANGE_ORDER_NOT_FOUND')
    }
  } else {
    await assertCanViewProject(order.contract.projectId, user)
    // Phiếu in có đơn giá, thành tiền: chỉ người xem được tiền của dự án mới in được.
    if (!(await canViewFinance(order.contract.projectId, user))) {
      throw new AppError(403, 'Bạn không có quyền xem giá trị phiếu phát sinh', 'FORBIDDEN')
    }
  }

  const [items, decider, valueChange] = await Promise.all([
    ChangeOrderItem.findAll({
      where: { changeOrderId: order.id },
      attributes: ['groupName', 'name', 'unit', 'quantity', 'unitPrice', 'amount'],
      order: [['sortOrder', 'ASC'], ['id', 'ASC']],
    }),
    order.decidedBy ? User.findByPk(order.decidedBy, { attributes: ['fullName'] }) : null,
    // Giá trị hợp đồng trước và sau khi duyệt đã ghi lúc duyệt phiếu (VALUE_CHANGE của hợp đồng).
    order.status === 'APPROVED'
      ? ActivityLog.findOne({
          where: { entityType: 'CONTRACT', entityId: order.contractId, action: 'VALUE_CHANGE', details: { changeOrderId: order.id } },
          attributes: ['details'],
        })
      : null,
  ])
  return { order, items, decider, valueChange: valueChange?.details ?? null }
}

const infoRow = (label, value) => [{ text: label, color: '#555555' }, { text: value || '—' }]

const contractValueLines = (order, valueChange) => {
  if (order.status === 'APPROVED' && valueChange) {
    return [
      infoRow('Giá trị hợp đồng trước phiếu', `${formatMoney(valueChange.from)} đ`),
      infoRow('Giá trị hợp đồng sau phiếu', `${formatMoney(valueChange.to)} đ`),
    ]
  }
  if (order.status === 'DRAFT' || order.status === 'PENDING_CUSTOMER') {
    const current = BigInt(order.contract.currentValue)
    return [
      infoRow('Giá trị hợp đồng hiện tại', `${formatMoney(current)} đ`),
      infoRow('Giá trị nếu khách duyệt phiếu', `${formatMoney(current + BigInt(order.totalAmount))} đ`),
    ]
  }
  return []
}

const decisionBlock = (order, decider) => {
  if (!order.decidedAt) return []
  const verb = order.status === 'APPROVED' ? 'đồng ý' : 'từ chối'
  const via = order.decisionVia === 'ON_BEHALF' ? ` (${decider?.fullName ?? 'quản lý dự án'} ghi nhận thay khách)` : ''
  return [
    { text: 'Ý kiến của khách hàng', style: 'section' },
    { text: `Khách hàng ${verb} lúc ${formatDateTime(order.decidedAt)}${via}.` },
    order.decisionNote ? { text: `Ghi chú: ${order.decisionNote}`, margin: [0, 2, 0, 0] } : null,
  ].filter(Boolean)
}

const buildDocument = ({ order, items, decider, valueChange }) => {
  const { contract } = order
  const { project } = contract
  const customer = project.customer

  const itemRows = items.map((item, index) => [
    { text: String(index + 1), alignment: 'center' },
    item.groupName ? { stack: [item.name, { text: item.groupName, fontSize: 8, color: '#555555' }] } : item.name,
    item.unit,
    { text: quantityFormat.format(Number(item.quantity)), alignment: 'right' },
    { text: formatMoney(item.unitPrice), alignment: 'right' },
    { text: formatMoney(item.amount), alignment: 'right' },
  ])

  return {
    pageSize: 'A4',
    pageMargins: [40, 48, 40, 56],
    info: { title: `Phiếu phát sinh ${order.code} - Hợp đồng ${contract.code}` },
    defaultStyle: { font: 'Roboto', fontSize: 10, lineHeight: 1.25 },
    styles: {
      title: { fontSize: 16, bold: true, alignment: 'center' },
      section: { fontSize: 11, bold: true, margin: [0, 12, 0, 4] },
      tableHeader: { bold: true, fillColor: '#eeeeee' },
    },
    footer: (currentPage, pageCount) => ({
      columns: [
        { text: `In lúc ${formatDateTime(new Date())}`, fontSize: 8, color: '#555555' },
        { text: `Trang ${currentPage}/${pageCount}`, fontSize: 8, color: '#555555', alignment: 'right' },
      ],
      margin: [40, 16, 40, 0],
    }),
    content: [
      {
        columns: [
          { text: 'HouseF', bold: true },
          { text: `Số: ${order.code} · Hợp đồng ${contract.code}`, alignment: 'right' },
        ],
      },
      { text: 'PHIẾU PHÁT SINH', style: 'title', margin: [0, 16, 0, 2] },
      { text: order.title, alignment: 'center', bold: true },
      { text: `(${STATUS_TEXT[order.status]})`, alignment: 'center', italics: true, color: '#555555', margin: [0, 2, 0, 12] },
      {
        table: {
          widths: [150, '*'],
          body: [
            infoRow('Dự án', project.name),
            infoRow('Địa chỉ thi công', project.address),
            infoRow('Khách hàng', customer ? [customer.name, customer.phone].filter(Boolean).join(' · ') : null),
            infoRow('Hợp đồng', `${contract.code}, ký ngày ${formatDateOnly(contract.signedDate)}`),
            infoRow('Ngày lập phiếu', `${formatDate(order.createdAt)}${order.creator ? `, người lập: ${order.creator.fullName}` : ''}`),
          ],
        },
        layout: 'noBorders',
      },
      ...(order.reason ? [{ text: 'Lý do phát sinh', style: 'section' }, { text: order.reason }] : []),
      { text: 'Nội dung phát sinh', style: 'section' },
      {
        table: {
          headerRows: 1,
          widths: [24, '*', 40, 56, 76, 84],
          body: [
            [
              { text: 'STT', style: 'tableHeader', alignment: 'center' },
              { text: 'Hạng mục', style: 'tableHeader' },
              { text: 'ĐVT', style: 'tableHeader' },
              { text: 'Khối lượng', style: 'tableHeader', alignment: 'right' },
              { text: 'Đơn giá (đ)', style: 'tableHeader', alignment: 'right' },
              { text: 'Thành tiền (đ)', style: 'tableHeader', alignment: 'right' },
            ],
            ...itemRows,
            [
              { text: 'Tổng giá trị phát sinh', colSpan: 5, bold: true },
              {}, {}, {}, {},
              { text: formatMoney(order.totalAmount), bold: true, alignment: 'right' },
            ],
          ],
        },
        layout: { hLineColor: '#bbbbbb', vLineColor: '#bbbbbb' },
      },
      { text: `Bằng chữ: ${moneyToWords(order.totalAmount)}.`, italics: true, margin: [0, 4, 0, 0] },
      { text: 'Khối lượng âm là phần cắt giảm so với dự toán đã ký.', fontSize: 8, color: '#555555', margin: [0, 2, 0, 0] },
      ...(contractValueLines(order, valueChange).length
        ? [
            { text: 'Ảnh hưởng tới giá trị hợp đồng', style: 'section' },
            { table: { widths: [150, '*'], body: contractValueLines(order, valueChange) }, layout: 'noBorders' },
          ]
        : []),
      ...decisionBlock(order, decider),
      {
        columns: [
          {
            stack: [
              { text: 'ĐẠI DIỆN KHÁCH HÀNG', bold: true },
              { text: '(Ký, ghi rõ họ tên)', italics: true, fontSize: 9 },
              { text: customer?.name ?? '', margin: [0, 56, 0, 0] },
            ],
            alignment: 'center',
          },
          {
            stack: [
              { text: 'ĐẠI DIỆN BÊN THI CÔNG', bold: true },
              { text: '(Ký, ghi rõ họ tên)', italics: true, fontSize: 9 },
              { text: order.creator?.fullName ?? '', margin: [0, 56, 0, 0] },
            ],
            alignment: 'center',
          },
        ],
        margin: [0, 24, 0, 0],
        unbreakable: true,
      },
    ],
  }
}

export const getChangeOrderPdf = async (id, user) => {
  const data = await loadPdfData(id, user)
  const buffer = await renderPdf(buildDocument(data))
  return { buffer, filename: `${asciiName(data.order.code)}_${asciiName(data.order.contract.code)}.pdf` }
}
