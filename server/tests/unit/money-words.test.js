import { moneyToWords } from '../../src/utils/money-words.js'

describe('Đọc số tiền bằng chữ', () => {
  it.each([
    ['0', 'Không đồng'],
    ['15', 'Mười lăm đồng'],
    ['21', 'Hai mươi mốt đồng'],
    ['105', 'Một trăm linh năm đồng'],
    ['1005000', 'Một triệu không trăm linh năm nghìn đồng'],
    ['10230000', 'Mười triệu hai trăm ba mươi nghìn đồng'],
    ['139572500', 'Một trăm ba mươi chín triệu năm trăm bảy mươi hai nghìn năm trăm đồng'],
    ['1050000000', 'Một tỷ không trăm năm mươi triệu đồng'],
    ['2000000000000', 'Hai nghìn tỷ đồng'],
    ['-570000', 'Giảm năm trăm bảy mươi nghìn đồng'],
  ])('%s', (value, words) => {
    expect(moneyToWords(value)).toBe(words)
  })
})
