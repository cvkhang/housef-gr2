// Chụp phần báo cáo đang hiển thị rồi ghép thành PDF khổ A4 ngang.
// Đầu trang: phần tử #pdf-header; nội dung: các phần tử .pdf-section; phần tử .pdf-exclude bị ẩn khi chụp.

const PAGE_WIDTH = 297
const PAGE_HEIGHT = 210
const MARGIN = 15
const PRINTABLE_WIDTH = PAGE_WIDTH - MARGIN * 2
const PRINTABLE_HEIGHT = PAGE_HEIGHT - MARGIN * 2
// jsPDF mặc định không có font tiếng Việt nên chữ in trực tiếp lên PDF viết không dấu.
const RUNNING_HEADER = 'HOUSEF - BAO CAO QUAN TRI'

// Màu lấy theo token CSS để PDF giống giao diện đang dùng (sáng hoặc tối).
const cssColor = (name) => {
  const probe = document.createElement('div')
  probe.style.color = `var(${name})`
  document.body.appendChild(probe)
  const rgb = getComputedStyle(probe).color.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number)
  probe.remove()
  return rgb
}

const hideExcluded = (doc) => {
  doc.querySelectorAll('.pdf-exclude').forEach((el) => el.style.setProperty('display', 'none', 'important'))
}

export async function exportReportPdf(fileName) {
  const header = document.getElementById('pdf-header')
  const sections = document.querySelectorAll('.pdf-section')
  if (!header) throw new Error('Không tìm thấy nội dung báo cáo')

  const bg = cssColor('--bg')
  const muted = cssColor('--text-secondary')
  const line = cssColor('--border')

  // Thư viện PDF nặng (~400 KB) nên chỉ tải khi người dùng bấm xuất PDF.
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas-pro'), import('jspdf')])
  const capture = (el) =>
    html2canvas(el, { scale: 2, useCORS: true, backgroundColor: `rgb(${bg.join(',')})`, logging: false, onclone: hideExcluded })

  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  const paintBackground = () => {
    pdf.setFillColor(...bg)
    pdf.rect(0, 0, PAGE_WIDTH, PAGE_HEIGHT, 'F')
  }
  const newPage = () => {
    pdf.addPage()
    paintBackground()
    pdf.setFontSize(8)
    pdf.setTextColor(...muted)
    pdf.text(RUNNING_HEADER, MARGIN, MARGIN - 5)
    pdf.setDrawColor(...line)
    pdf.line(MARGIN, MARGIN - 3, PAGE_WIDTH - MARGIN, MARGIN - 3)
    return MARGIN
  }

  paintBackground()
  const headerCanvas = await capture(header)
  const headerHeight = (headerCanvas.height * PRINTABLE_WIDTH) / headerCanvas.width
  pdf.addImage(headerCanvas.toDataURL('image/png'), 'PNG', MARGIN, MARGIN, PRINTABLE_WIDTH, headerHeight, undefined, 'FAST')
  let y = MARGIN + headerHeight + 8

  for (const el of sections) {
    const canvas = await capture(el)
    const pxPerMm = canvas.width / PRINTABLE_WIDTH
    const sectionHeight = canvas.height / pxPerMm

    // Vị trí các dòng bảng, biểu đồ (theo pixel của canvas) để không cắt ngang chúng khi sang trang.
    const rect = el.getBoundingClientRect()
    const domToCanvas = canvas.width / rect.width
    const blocks = Array.from(el.querySelectorAll('tr, li, .recharts-wrapper')).map((child) => {
      const r = child.getBoundingClientRect()
      return { top: (r.top - rect.top) * domToCanvas, bottom: (r.bottom - rect.top) * domToCanvas }
    })

    // Cả phần vừa một trang nhưng không vừa chỗ còn lại: sang trang mới luôn.
    if (sectionHeight <= PRINTABLE_HEIGHT && PAGE_HEIGHT - MARGIN - y < sectionHeight) y = newPage()

    let offset = 0
    while (offset < canvas.height) {
      const remainingMm = PAGE_HEIGHT - MARGIN - y
      if (remainingMm < 30) {
        y = newPage()
        continue
      }

      let slicePx = Math.min(remainingMm * pxPerMm, canvas.height - offset)
      const cut = blocks
        .filter((b) => b.top > offset && b.top < offset + slicePx && b.bottom > offset + slicePx)
        .reduce((min, b) => Math.min(min, b.top), Infinity)
      if (cut !== Infinity) slicePx = cut - offset

      const slice = document.createElement('canvas')
      slice.width = canvas.width
      slice.height = slicePx
      slice.getContext('2d').drawImage(canvas, 0, offset, canvas.width, slicePx, 0, 0, canvas.width, slicePx)
      pdf.addImage(slice.toDataURL('image/png'), 'PNG', MARGIN, y, PRINTABLE_WIDTH, slicePx / pxPerMm, undefined, 'FAST')

      offset += slicePx
      y += slicePx / pxPerMm + 6
      if (offset < canvas.height) y = newPage()
    }
  }

  const pageCount = pdf.internal.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    pdf.setPage(i)
    pdf.setFontSize(8)
    pdf.setTextColor(...muted)
    pdf.text(`Trang ${i} / ${pageCount}`, PAGE_WIDTH - MARGIN - 20, PAGE_HEIGHT - 8)
  }

  pdf.save(fileName)
}
