import { createRequire } from 'node:module'
import path from 'node:path'

// Dùng font Roboto đi kèm pdfmake (có đủ dấu tiếng Việt), đọc thẳng từ node_modules.
const require = createRequire(import.meta.url)
const FONT_DIR = path.join(path.dirname(require.resolve('pdfmake/package.json')), 'fonts', 'Roboto')

// Nạp pdfmake khi có người in lần đầu chứ không lúc khởi động. Lý do: pdfmake 0.3 dùng fontkit dạng ES module,
// Jest trên Node 22 không nạp được kiểu đó, nạp sẵn sẽ làm hỏng mọi bộ test API (test PDF thay renderPdf bằng hàm giả).
let pdfmakePromise = null
const loadPdfmake = () => {
  pdfmakePromise ??= import('pdfmake').then(({ default: pdfmake }) => {
    pdfmake.setFonts({
      Roboto: {
        normal: path.join(FONT_DIR, 'Roboto-Regular.ttf'),
        bold: path.join(FONT_DIR, 'Roboto-Medium.ttf'),
        italics: path.join(FONT_DIR, 'Roboto-Italic.ttf'),
        bolditalics: path.join(FONT_DIR, 'Roboto-MediumItalic.ttf'),
      },
    })
    // Phiếu có chữ do người dùng nhập: không cho pdfmake tải URL hay đọc file nào ngoài thư mục font.
    pdfmake.setUrlAccessPolicy(() => false)
    pdfmake.setLocalAccessPolicy((filePath) => path.resolve(filePath).startsWith(FONT_DIR))
    return pdfmake
  })
  return pdfmakePromise
}

export const renderPdf = async (docDefinition) => (await loadPdfmake()).createPdf(docDefinition).getBuffer()
