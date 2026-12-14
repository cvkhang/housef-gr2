// Đọc số tiền bằng chữ cho dòng "Bằng chữ" trên phiếu in. Nhận số nguyên đồng (chuỗi hoặc BigInt).
const DIGITS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín']

// Đọc một nhóm 3 chữ số. full = true khi nhóm không đứng đầu, phải đọc cả "không trăm", "linh".
const readGroup = (n, full) => {
  const hundreds = Math.floor(n / 100)
  const tens = Math.floor((n % 100) / 10)
  const units = n % 10
  const words = []

  if (hundreds > 0 || full) words.push(DIGITS[hundreds], 'trăm')
  if (tens === 0) {
    if (units > 0 && words.length > 0) words.push('linh')
  } else if (tens === 1) {
    words.push('mười')
  } else {
    words.push(DIGITS[tens], 'mươi')
  }
  if (units === 1 && tens >= 2) words.push('mốt')
  else if (units === 5 && tens >= 1) words.push('lăm')
  else if (units > 0) words.push(DIGITS[units])
  return words.join(' ')
}

const GROUP_NAMES = ['', 'nghìn', 'triệu']
const BILLION = 1000000000n

// Phần dưới một tỷ: tách nhóm 3 chữ số, bỏ qua nhóm bằng 0.
const readBelowBillion = (n, full) => {
  const groups = [Number(n % 1000n), Number((n / 1000n) % 1000n), Number(n / 1000000n)]
  const top = groups.findLastIndex((g) => g > 0)
  const words = []
  for (let i = top; i >= 0; i -= 1) {
    if (groups[i] === 0) continue
    words.push(readGroup(groups[i], full || i < top), GROUP_NAMES[i])
  }
  return words.filter(Boolean).join(' ')
}

const readPositive = (n) => {
  if (n < BILLION) return readBelowBillion(n, false)
  const rest = n % BILLION
  const head = `${readPositive(n / BILLION)} tỷ`
  return rest === 0n ? head : `${head} ${readBelowBillion(rest, true)}`
}

export const moneyToWords = (value) => {
  const n = BigInt(value)
  if (n === 0n) return 'Không đồng'
  const text = `${readPositive(n < 0n ? -n : n)} đồng`
  const sentence = n < 0n ? `giảm ${text}` : text
  return sentence.charAt(0).toUpperCase() + sentence.slice(1)
}
