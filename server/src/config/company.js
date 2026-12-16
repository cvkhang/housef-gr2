const company = {
  name: 'Công ty TNHH Nội thất HouseF (giả định)',
  address: '12 đường Mẫu, Hà Nội',
  taxCode: '0000000000',
}

export const companyHeader = () => ({
  stack: [
    { text: company.name, bold: true },
    { text: company.address + ' · MST ' + company.taxCode, fontSize: 9 },
  ],
  margin: [0, 0, 0, 12],
})
