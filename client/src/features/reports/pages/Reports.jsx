import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import apiClient from '@/lib/apiClient'
import { KPIDashboardCharts } from '../components/KPIDashboardCharts'
import { StaffKPITable } from '../components/StaffKPITable'
import { RadarKPIChart } from '../components/RadarKPIChart'
import { KPITrendChart } from '../components/KPITrendChart'
import { ProjectFinancialsTable } from '../components/ProjectFinancialsTable'
import { TaskPriorityChart } from '../components/TaskPriorityChart'
import { ProjectStatusChart } from '../components/ProjectStatusChart'
import { BudgetWaterfallChart } from '../components/BudgetWaterfallChart'
import { FileDown, RefreshCw, BarChart2, PieChart, TrendingUp } from 'lucide-react'
import toast from 'react-hot-toast'
import { BRANCH_LABELS, DEPARTMENT_LABELS } from '@/lib/constants'

export const Reports = () => {
  const [activeTab, setActiveTab] = useState('kpi')
  const [selectedStaff, setSelectedStaff] = useState(null)
  const [selectedBranch, setSelectedBranch] = useState('ALL')
  const [selectedDept, setSelectedDept] = useState('ALL')
  const [exportDropdownOpen, setExportDropdownOpen] = useState(false)

  const { data: kpiData, isLoading: isLoadingKPI, refetch: refetchKPI } = useQuery({
    queryKey: ['reports-kpi', selectedBranch, selectedDept],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (selectedBranch !== 'ALL') params.append('branch', selectedBranch)
      if (selectedDept !== 'ALL') params.append('department', selectedDept)
      const res = await apiClient.get(`/reports/kpi?${params.toString()}`)
      return res.data.data
    }
  })

  const { data: projectData, isLoading: isLoadingProjects, refetch: refetchProjects } = useQuery({
    queryKey: ['reports-projects', selectedBranch],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (selectedBranch !== 'ALL') params.append('branch', selectedBranch)
      const res = await apiClient.get(`/reports/projects?${params.toString()}`)
      return res.data.data
    }
  })

  const handleExport = async (type) => {
    try {
      const toastId = toast.loading('Đang chuẩn bị file xuất...')
      
      const params = new URLSearchParams()
      params.append('type', type)
      if (selectedBranch !== 'ALL') params.append('branch', selectedBranch)
      if (type === 'kpi' && selectedDept !== 'ALL') params.append('department', selectedDept)

      const res = await apiClient.get(`/reports/export?${params.toString()}`, { responseType: 'blob' })
      
      const url = window.URL.createObjectURL(new Blob([res.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      }))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `bao-cao-${type}-${new Date().getTime()}.xlsx`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      
      toast.success('Xuất file Excel thành công', { id: toastId })
    } catch (error) {
      console.error('[Excel Export] Error:', error)
      toast.error('Có lỗi xảy ra khi xuất báo cáo')
    }
  }

  const handleExportPDF = async () => {
    const toastId = toast.loading('Đang khởi tạo tệp PDF...')
    try {
      const headerElement = document.getElementById('pdf-header')
      const sectionElements = document.querySelectorAll('.pdf-section')
      
      if (!headerElement) {
        toast.error('Không tìm thấy nội dung báo cáo để xuất', { id: toastId })
        return
      }

      // Check if light mode is active and set dynamic colors
      const isLight = !document.documentElement.classList.contains('dark')
      const pdfBgColor = isLight ? '#faf8f6' : '#131414'
      const pdfBgRgb = isLight ? [250, 248, 246] : [19, 20, 20]
      const pdfTextRgb = isLight ? [77, 76, 75] : [130, 130, 130]
      const pdfLineRgb = isLight ? [201, 197, 192] : [40, 40, 40]

      // Thư viện PDF nặng (~400 KB) nên chỉ tải khi người dùng bấm xuất PDF.
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import('html2canvas-pro'),
        import('jspdf'),
      ])

      // Initialize PDF (Landscape A4: 297mm width x 210mm height)
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      })

      const pageWidth = 297
      const pageHeight = 210
      const margin = 15
      const topMargin = 15
      const bottomMargin = 15
      const printableWidth = pageWidth - (margin * 2) // 267mm

      // Fill first page background
      pdf.setFillColor(...pdfBgRgb)
      pdf.rect(0, 0, pageWidth, pageHeight, 'F')

      // 1. Render Header
      const headerCanvas = await html2canvas(headerElement, {
        scale: 2,
        useCORS: true,
        backgroundColor: pdfBgColor,
        logging: false,
        onclone: (clonedDoc) => {
          // Hide elements with pdf-exclude in the clone
          const excludes = clonedDoc.querySelectorAll('.pdf-exclude')
          excludes.forEach(el => el.style.setProperty('display', 'none', 'important'))
        }
      })

      const headerPdfHeight = (headerCanvas.height * printableWidth) / headerCanvas.width
      pdf.addImage(headerCanvas.toDataURL('image/png'), 'PNG', margin, topMargin, printableWidth, headerPdfHeight, undefined, 'FAST')

      let y = topMargin + headerPdfHeight + 8 // start position for sections

      const maxPrintableHeight = pageHeight - topMargin - bottomMargin

      // 2. Render each section
      for (let i = 0; i < sectionElements.length; i++) {
        const el = sectionElements[i]
        
        const canvas = await html2canvas(el, {
          scale: 2,
          useCORS: true,
          backgroundColor: pdfBgColor,
          logging: false,
          onclone: (clonedDoc) => {
            // Hide elements with pdf-exclude
            const excludes = clonedDoc.querySelectorAll('.pdf-exclude')
            excludes.forEach(excludeEl => excludeEl.style.setProperty('display', 'none', 'important'))
            
            // Replace ui-avatars.com images with initials in the clone to bypass CORS policies
            const avatars = clonedDoc.querySelectorAll('img[src*="ui-avatars.com"]')
            avatars.forEach(img => {
              const name = new URL(img.src).searchParams.get('name') || 'U'
              const initial = name.charAt(0).toUpperCase()
              
              const div = clonedDoc.createElement('div')
              div.className = img.className
              div.style.display = 'flex'
              div.style.alignItems = 'center'
              div.style.justifyContent = 'center'
              div.style.backgroundColor = isLight ? '#efecea' : '#191a1a'
              div.style.color = isLight ? '#8B6914' : '#c89f59'
              div.style.borderRadius = '4px'
              div.style.fontWeight = 'bold'
              div.style.fontSize = '14px'
              div.style.border = isLight ? '1px solid rgba(139, 105, 20, 0.2)' : '1px solid rgba(200, 159, 89, 0.2)'
              div.textContent = initial
              
              img.parentNode.replaceChild(div, img)
            })
          }
        })

        const elementPdfHeight = (canvas.height * printableWidth) / canvas.width
        const scale = canvas.width / printableWidth
        
        // Find boundaries of children to avoid slicing through them
        const rect = el.getBoundingClientRect()
        const domToCanvasScale = canvas.width / rect.width
        const childElements = el.querySelectorAll('tr, .recharts-wrapper, canvas, [role="article"]')
        const boundaries = Array.from(childElements).map(child => {
          const childRect = child.getBoundingClientRect()
          return {
            top: (childRect.top - rect.top) * domToCanvasScale,
            bottom: (childRect.bottom - rect.top) * domToCanvasScale
          }
        })

        // Check if the entire section fits on a single page, but not in the remaining space of the current page.
        // If so, push to a new page immediately.
        const remainingMmInitial = pageHeight - bottomMargin - y
        if (elementPdfHeight <= maxPrintableHeight && remainingMmInitial < elementPdfHeight) {
          pdf.addPage()
          pdf.setFillColor(...pdfBgRgb)
          pdf.rect(0, 0, pageWidth, pageHeight, 'F')
          
          // Render page header line (no diacritics)
          pdf.setFontSize(8)
          pdf.setTextColor(...pdfTextRgb)
          pdf.text('HOUSEF - BAO CAO PHAN TICH QUAN TRI', margin, topMargin - 5)
          pdf.setDrawColor(...pdfLineRgb)
          pdf.line(margin, topMargin - 3, pageWidth - margin, topMargin - 3)

          y = topMargin
        }

        let pixelScrollY = 0
        const totalPixelHeight = canvas.height
        const pagePixelHeight = maxPrintableHeight * scale

        while (pixelScrollY < totalPixelHeight) {
          const remainingMm = pageHeight - bottomMargin - y
          const remainingPixelHeight = remainingMm * scale

          // If remaining vertical space is too small (e.g. less than 30mm), push to new page
          if (remainingMm < 30 && pixelScrollY < totalPixelHeight) {
            pdf.addPage()
            pdf.setFillColor(...pdfBgRgb)
            pdf.rect(0, 0, pageWidth, pageHeight, 'F')
            
            // Render page header line (no diacritics)
            pdf.setFontSize(8)
            pdf.setTextColor(...pdfTextRgb)
            pdf.text('HOUSEF - BAO CAO PHAN TICH QUAN TRI', margin, topMargin - 5)
            pdf.setDrawColor(...pdfLineRgb)
            pdf.line(margin, topMargin - 3, pageWidth - margin, topMargin - 3)

            y = topMargin
            continue
          }

          // If the first child starting at current scroll position won't fit on this page,
          // but CAN fit on a clean page, push to a new page now!
          const activeChild = boundaries.find(b => b.top >= pixelScrollY - 5 && b.top <= pixelScrollY + 5)
          if (activeChild) {
            const childHeight = activeChild.bottom - activeChild.top
            const sliceBottom = pixelScrollY + remainingPixelHeight
            if (activeChild.bottom > sliceBottom && childHeight <= pagePixelHeight) {
              pdf.addPage()
              pdf.setFillColor(...pdfBgRgb)
              pdf.rect(0, 0, pageWidth, pageHeight, 'F')

              // Page Header line (no diacritics)
              pdf.setFontSize(8)
              pdf.setTextColor(...pdfTextRgb)
              pdf.text('HOUSEF - BAO CAO PHAN TICH QUAN TRI', margin, topMargin - 5)
              pdf.setDrawColor(...pdfLineRgb)
              pdf.line(margin, topMargin - 3, pageWidth - margin, topMargin - 3)

              y = topMargin
              continue
            }
          }

          let drawPixelHeight = Math.min(remainingPixelHeight, totalPixelHeight - pixelScrollY)
          const sliceBottom = pixelScrollY + drawPixelHeight

          // Adjust slice height if we cut through any child elements
          let bestCutPoint = null
          for (const boundary of boundaries) {
            if (boundary.top > pixelScrollY && boundary.top < sliceBottom && boundary.bottom > sliceBottom) {
              if (bestCutPoint === null || boundary.top < bestCutPoint) {
                const potentialHeight = boundary.top - pixelScrollY
                if (potentialHeight > 0) {
                  bestCutPoint = boundary.top
                }
              }
            }
          }

          if (bestCutPoint !== null) {
            drawPixelHeight = bestCutPoint - pixelScrollY
          }

          const drawMmHeight = drawPixelHeight / scale

          // Slice canvas
          const slice = document.createElement('canvas')
          slice.width = canvas.width
          slice.height = drawPixelHeight
          const ctx = slice.getContext('2d')
          ctx.drawImage(
            canvas,
            0, pixelScrollY, canvas.width, drawPixelHeight,
            0, 0, canvas.width, drawPixelHeight
          )

          const imgData = slice.toDataURL('image/png')
          pdf.addImage(imgData, 'PNG', margin, y, printableWidth, drawMmHeight, undefined, 'FAST')

          pixelScrollY += drawPixelHeight
          y += drawMmHeight + 6 // spacing between sections

          if (pixelScrollY < totalPixelHeight) {
            pdf.addPage()
            pdf.setFillColor(...pdfBgRgb)
            pdf.rect(0, 0, pageWidth, pageHeight, 'F')

            // Page Header line (no diacritics)
            pdf.setFontSize(8)
            pdf.setTextColor(...pdfTextRgb)
            pdf.text('HOUSEF - BAO CAO PHAN TICH QUAN TRI', margin, topMargin - 5)
            pdf.setDrawColor(...pdfLineRgb)
            pdf.line(margin, topMargin - 3, pageWidth - margin, topMargin - 3)

            y = topMargin
          }
        }
      }

      // Add page numbers at the footer of each page
      const pageCount = pdf.internal.getNumberOfPages()
      for (let i = 1; i <= pageCount; i++) {
        pdf.setPage(i)
        pdf.setFontSize(8)
        pdf.setTextColor(...pdfTextRgb)
        // Add footer text: Page X of Y
        pdf.text(`Trang ${i} / ${pageCount}`, pageWidth - margin - 20, pageHeight - 8)
        pdf.text('BAO CAO BAO MAT - HOUSEF © ' + new Date().getFullYear(), margin, pageHeight - 8)
      }

      pdf.save(`bao-cao-${activeTab}-${new Date().getTime()}.pdf`)
      toast.success('Xuất file PDF thành công', { id: toastId })
    } catch (error) {
      console.error('[PDF Export] Error:', error)
      toast.error('Có lỗi xảy ra khi tạo tệp PDF', { id: toastId })
    }
  }

  // Build radar data from selected staff
  const radarData = selectedStaff ? {
    quality: (selectedStaff.avgQuality || 0) * 20,
    timeliness: selectedStaff.onTimeRate || 0,
    passRate: selectedStaff.firstTimePassRate || 0,
    evidence: (selectedStaff.avgEvidence || 0) * 20,
    completion: selectedStaff.completionRate || 0,
  } : null

  const isRefetching = (activeTab === 'kpi' && isLoadingKPI) || (activeTab === 'projects' && isLoadingProjects)

  const tabs = [
    { key: 'kpi', label: 'Nhân sự (KPI)', icon: BarChart2 },
    { key: 'trend', label: 'Xu hướng', icon: TrendingUp },
    { key: 'projects', label: 'Tài chính & Tiến độ', icon: PieChart },
  ]

  return (
    <div id="kpi-report-container" className="flex-1 overflow-auto p-4 md:p-10 bg-surface text-on-surface min-h-screen">
      <div className="max-w-[1400px] mx-auto space-y-10">
        
        {/* Header Section */}
        <div id="pdf-header" className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 pb-6 border-b border-outline-variant/20">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-4xl font-extrabold tracking-tighter text-on-surface">
                Báo Cáo
              </h2>
              <button
                onClick={() => {
                  if (activeTab === 'kpi') refetchKPI()
                  else refetchProjects()
                }}
                title="Làm mới dữ liệu"
                className="p-2 text-on-surface-variant hover:text-primary hover:bg-surface-container-high/50 transition-all rounded-full cursor-pointer pdf-exclude flex items-center justify-center"
              >
                <RefreshCw className={`w-5 h-5 ${isRefetching ? 'animate-spin text-primary' : ''}`} />
              </button>
            </div>
            <p className="text-on-surface-variant font-medium">
              Phân tích quản trị / {tabs.find(t => t.key === activeTab)?.label}
              {selectedBranch !== 'ALL' && ` - Chi nhánh: ${BRANCH_LABELS[selectedBranch]}`}
              {activeTab === 'kpi' && selectedDept !== 'ALL' && ` - Phòng ban: ${DEPARTMENT_LABELS[selectedDept]}`}
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3 pdf-exclude">
             {/* Bộ lọc Chi nhánh */}
             {activeTab !== 'trend' && (
               <select
                 value={selectedBranch}
                 onChange={e => { setSelectedBranch(e.target.value); setSelectedStaff(null); }}
                 className="bg-surface-container-high text-[11px] font-bold uppercase tracking-widest px-4 py-3 text-on-surface outline-none border-none cursor-pointer rounded-xs"
               >
                 <option value="ALL">Tất cả chi nhánh</option>
                 {Object.entries(BRANCH_LABELS).map(([key, label]) => (
                   <option key={key} value={key}>{label}</option>
                 ))}
               </select>
             )}

             {/* Bộ lọc Phòng ban */}
             {activeTab === 'kpi' && (
               <select
                 value={selectedDept}
                 onChange={e => { setSelectedDept(e.target.value); setSelectedStaff(null); }}
                 className="bg-surface-container-high text-[11px] font-bold uppercase tracking-widest px-4 py-3 text-on-surface outline-none border-none cursor-pointer rounded-xs"
               >
                 <option value="ALL">Tất cả bộ phận</option>
                 {Object.entries(DEPARTMENT_LABELS).map(([key, label]) => (
                   <option key={key} value={key}>{label}</option>
                 ))}
               </select>
             )}

             <div className="relative">
               <button
                 onClick={() => setExportDropdownOpen(!exportDropdownOpen)}
                 className="flex items-center gap-2 px-5 py-3 bg-primary hover:bg-primary-dim transition-colors text-on-primary font-bold text-[0.6875rem] uppercase tracking-widest cursor-pointer rounded-xs"
               >
                 <FileDown className="w-3.5 h-3.5" />
                 <span>Xuất báo cáo</span>
               </button>

               {exportDropdownOpen && (
                 <>
                   <div 
                     className="fixed inset-0 z-10" 
                     onClick={() => setExportDropdownOpen(false)}
                   />
                   <div className="absolute right-0 mt-2 w-48 bg-surface-container-highest border border-outline-variant/20 rounded-xs shadow-xl z-20 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150">
                     <button
                       onClick={() => {
                         handleExport(activeTab === 'projects' ? 'projects' : 'kpi');
                         setExportDropdownOpen(false);
                       }}
                       className="w-full text-left px-4 py-3 text-xs text-on-surface hover:bg-surface-container-high hover:text-primary transition-colors flex items-center gap-2 cursor-pointer font-medium"
                     >
                       <FileDown className="w-3.5 h-3.5" />
                       <span>Xuất file Excel (.xlsx)</span>
                     </button>
                     <button
                       onClick={() => {
                         handleExportPDF();
                         setExportDropdownOpen(false);
                       }}
                       className="w-full text-left px-4 py-3 text-xs text-on-surface hover:bg-surface-container-high hover:text-primary border-t border-outline-variant/10 transition-colors flex items-center gap-2 cursor-pointer font-medium"
                     >
                       <BarChart2 className="w-3.5 h-3.5" />
                       <span>Xuất file PDF (.pdf)</span>
                     </button>
                   </div>
                 </>
               )}
             </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-outline-variant/10 w-full mb-10 pdf-exclude">
          {tabs.map(tab => {
            const Icon = tab.icon
            return (
              <button
                key={tab.key}
                onClick={() => { setActiveTab(tab.key); setSelectedStaff(null) }}
                className={`flex items-center gap-2 px-8 py-4 text-[0.75rem] uppercase tracking-[0.15em] font-bold transition-all relative ${
                  activeTab === tab.key
                    ? 'text-primary'
                    : 'text-on-surface-variant hover:bg-surface-container/50 hover:text-on-surface'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
                {activeTab === tab.key && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />}
              </button>
            )
          })}
        </div>

        {/* Content Area */}
        {(activeTab === 'kpi' && isLoadingKPI) || (activeTab === 'projects' && isLoadingProjects) ? (
          <div className="flex justify-center py-32">
            <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-1000">

            {/* Tab: Nhân sự (KPI) */}
            {activeTab === 'kpi' && kpiData && (
              <>
                <div className="pdf-section">
                  <KPIDashboardCharts data={kpiData} />
                </div>

                {/* Radar + Table side by side when staff is selected */}
                <div className={`grid gap-10 pdf-section ${selectedStaff ? 'grid-cols-1 xl:grid-cols-3' : 'grid-cols-1'}`}>
                  <div className={selectedStaff ? 'xl:col-span-2' : ''}>
                    <StaffKPITable
                      data={kpiData.staffMetrics}
                      selectedStaffId={selectedStaff?.id}
                      onSelectStaff={setSelectedStaff}
                    />
                  </div>

                  {selectedStaff && radarData && (
                    <div className="xl:sticky xl:top-24">
                      <RadarKPIChart
                        data={radarData}
                        label={selectedStaff.fullName || selectedStaff.staffName}
                      />
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Tab: Xu hướng */}
            {activeTab === 'trend' && (
              <div className="pdf-section">
                <KPITrendChart />
              </div>
            )}

            {/* Tab: Tài chính & Tiến độ */}
            {activeTab === 'projects' && projectData && (
              <>
                {/* Tổng quan dự án và phân bổ ưu tiên */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-10 pdf-section">
                  <ProjectStatusChart data={projectData.statusSummary} />
                  <TaskPriorityChart data={projectData.priorityDistribution} />
                </div>

                {/* Ngân sách kế hoạch và thực tế */}
                <div className="pdf-section">
                  <BudgetWaterfallChart data={projectData.projectMetrics} />
                </div>

                <div className="pdf-section">
                  <ProjectFinancialsTable data={projectData.projectMetrics} />
                </div>
              </>
            )}
          </div>
        )}

      </div>
    </div>
  )
}
