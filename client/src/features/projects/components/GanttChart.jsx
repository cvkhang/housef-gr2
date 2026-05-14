import { useMemo, useRef, useEffect, useState } from 'react'
import { TASK_STATUS_LABELS } from '@/lib/constants'
import { CHART_THEME } from '@/components/ui/chart-coordinate'
import Card from '@/components/ui/Card'
import GanttTooltip from './gantt-tooltip'
import { ZoomIn, ZoomOut } from 'lucide-react'


const STATUS_STYLE = {
  TODO: { bg: CHART_THEME.neutral, label: 'text-on-surface-variant' },
  IN_PROGRESS: { bg: CHART_THEME.primary, label: 'text-primary' },
  PENDING_REVIEW: { bg: CHART_THEME.warning, label: 'text-on-surface' },
  DONE: { bg: CHART_THEME.success, label: 'text-success' },
  CANCELLED: { bg: CHART_THEME.surfaceHigh, label: 'text-on-surface-variant' },
}

const OVERDUE_STYLE = { bg: CHART_THEME.error }
const HATCH_PATTERN = `repeating-linear-gradient(45deg, ${CHART_THEME.error}, ${CHART_THEME.error} 2px, transparent 2px, transparent 4px)`
const OVERDUE_OVERLAY = `repeating-linear-gradient(45deg, rgba(238, 125, 119, 0.5), rgba(238, 125, 119, 0.5) 6px, transparent 6px, transparent 12px)`


const parseDateLocal = (dateStr) => {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(y, m - 1, d)
}


export default function GanttChart({ tasks = [], projectStart, projectEnd }) {
  const scrollRef = useRef(null)
  const [scale, setScale] = useState(1)
  const [baseWidth, setBaseWidth] = useState(28)
  const [tooltip, setTooltip] = useState({ visible: false, x: 0, y: 0, task: null })
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000) // update every minute
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!scrollRef.current) return
    const observer = new ResizeObserver((entries) => {
      const cw = entries[0].contentRect.width
      if (cw > 0) setBaseWidth(cw / 14)
    })
    observer.observe(scrollRef.current)
    return () => observer.disconnect()
  }, [])

  const colWidth = Math.max(12, baseWidth * scale)

  // Compute date range from task boundaries
  const { days, startDate, totalDays } = useMemo(() => {
    let minDateMs = projectStart ? new Date(projectStart).getTime() : new Date().getTime()
    let maxDateMs = projectEnd ? new Date(projectEnd).getTime() : new Date().getTime() + 30 * 24 * 3600 * 1000

    tasks.forEach(t => {
      const taskStart = t.createdAt ? new Date(t.createdAt).getTime() : new Date().getTime()
      const taskEnd = t.dueDate ? new Date(t.dueDate).getTime() : taskStart + 7 * 86400000
      minDateMs = Math.min(minDateMs, taskStart)
      maxDateMs = Math.max(maxDateMs, taskEnd)

      t.activityLogs?.forEach(log => {
        if (log.createdAt) {
          const logTime = new Date(log.createdAt).getTime()
          minDateMs = Math.min(minDateMs, logTime)
          maxDateMs = Math.max(maxDateMs, logTime)
        }
      })
    })

    const rangeStart = new Date(minDateMs)
    rangeStart.setDate(rangeStart.getDate() - 3)
    // Normalize to local midnight so day columns align with parseDateLocal
    rangeStart.setHours(0, 0, 0, 0)
    const rangeEnd = new Date(maxDateMs)
    rangeEnd.setDate(rangeEnd.getDate() + 5)

    const total = Math.max(7, Math.ceil((rangeEnd - rangeStart) / (1000 * 60 * 60 * 24)))
    const dayList = []
    const d = new Date(rangeStart)
    for (let i = 0; i < total; i++) {
      dayList.push(new Date(d))
      d.setDate(d.getDate() + 1)
    }
    return { days: dayList, startDate: rangeStart, totalDays: total }
  }, [projectStart, projectEnd, tasks])

  // Scroll to today on mount
  useEffect(() => {
    if (!scrollRef.current || baseWidth === 28) return
    const today = new Date()
    const dayOffset = Math.floor((today - startDate) / (1000 * 60 * 60 * 24))
    const containerWidth = scrollRef.current.clientWidth
    scrollRef.current.scrollLeft = Math.max(0, dayOffset * colWidth - containerWidth / 3)
  }, [startDate, colWidth, baseWidth])

  const today = new Date()
  const todayIndex = days.findIndex(d =>
    d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear()
  )

  // Sort tasks: active first, then by due date
  const sortedTasks = useMemo(() => {
    const order = { IN_PROGRESS: 0, PENDING_REVIEW: 1, TODO: 2, DONE: 3, CANCELLED: 4 }
    return [...tasks].sort((a, b) => {
      const diff = (order[a.status] ?? 5) - (order[b.status] ?? 5)
      if (diff !== 0) return diff
      return new Date(a.dueDate || '9999') - new Date(b.dueDate || '9999')
    })
  }, [tasks])

  const getBarPosition = (task) => {
    const taskStart = task.createdAt ? new Date(task.createdAt) : new Date(startDate)
    const colStart = Math.max(0, Math.floor((taskStart - startDate) / (1000 * 60 * 60 * 24)))
    return { colStart }
  }

  const isOverdue = (t) => {
    if (t.status === 'DONE' || t.status === 'CANCELLED') return false
    if (!t.dueDate) return false
    // Overdue = current time is past the end of the deadline day (local time)
    const deadlineEnd = parseDateLocal(t.dueDate).getTime() + 86400000
    return new Date().getTime() >= deadlineEnd
  }

  const formatDay = (d) => d.getDate()

  const handleZoomIn = () => setScale(prev => Math.min(prev + 0.25, 4))
  const handleZoomOut = () => setScale(prev => Math.max(prev - 0.25, 0.25))

  if (tasks.length === 0) {
    return (
      <Card className="flex flex-col items-center justify-center gap-3 h-64">
        <span className="text-on-surface-variant text-[10px] uppercase font-bold tracking-widest">
          Chưa có công việc nào để hiển thị
        </span>
      </Card>
    )
  }

  const gridW = totalDays * colWidth
  const LEFT_COL = 220

  return (
    <Card className="p-0 overflow-hidden bg-surface-container-low">
      <div className="p-6 md:p-8 border-b border-outline-variant/10 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div>
            <h3 className="text-[0.6875rem] uppercase tracking-[0.2em] font-black text-on-surface mb-1">
              Gantt Chart
            </h3>
            <p className="text-[10px] text-on-surface-variant uppercase tracking-widest">
              Timeline công việc, trạng thái và hạn chót theo ngày
            </p>
          </div>

          <div className="flex items-center bg-surface-container-high overflow-hidden">
            <button onClick={handleZoomOut} disabled={scale <= 0.25} className="p-2 text-on-surface-variant hover:bg-primary hover:text-on-primary transition-colors disabled:opacity-30 cursor-pointer">
              <ZoomOut size={14} />
            </button>
            <span className="px-3 text-[10px] font-black text-on-surface tabular-nums">{Math.round(scale * 100)}%</span>
            <button onClick={handleZoomIn} disabled={scale >= 4} className="p-2 text-on-surface-variant hover:bg-primary hover:text-on-primary transition-colors disabled:opacity-30 cursor-pointer">
              <ZoomIn size={14} />
            </button>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-x-5 gap-y-2">
          {Object.entries(TASK_STATUS_LABELS).map(([key, label]) => (
            <div key={key} className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 shrink-0" style={{ backgroundColor: STATUS_STYLE[key]?.bg }} />
              <span className="text-[10px] uppercase tracking-widest font-bold text-on-surface-variant">{label}</span>
            </div>
          ))}
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 shrink-0" style={{ background: HATCH_PATTERN }} />
            <span className="text-[10px] uppercase tracking-widest font-bold text-error">Quá hạn</span>
          </div>
        </div>
      </div>

      {/* Main grid: fixed left + scrollable right */}
      <div style={{ display: 'grid', gridTemplateColumns: `${LEFT_COL}px 1fr`, overflow: 'hidden' }}>

        {/* LEFT: Task names */}
        <div className="border-r border-outline-variant/10 bg-surface-container-low z-10">
          {/* Header */}
          <div className="h-10 flex items-end px-4 pb-1.5 border-b border-outline-variant/10 bg-surface">
            <span className="text-[10px] uppercase tracking-[0.12em] font-bold text-on-surface-variant">
              Công việc ({sortedTasks.length})
            </span>
          </div>
          {/* Rows */}
          {sortedTasks.map((task) => {
            const overdue = isOverdue(task)
            const statusStyle = overdue ? OVERDUE_STYLE : (STATUS_STYLE[task.status] || STATUS_STYLE.TODO)
            return (
              <div key={task.id} className="h-9 flex items-center gap-2.5 px-4 border-b border-outline-variant/5 hover:bg-surface-container/40 transition-colors group">
                <div className="w-2 h-2 shrink-0" style={{ backgroundColor: statusStyle.bg }} />
                <span className="text-[11px] font-medium text-on-surface/90 truncate flex-1 group-hover:text-primary transition-colors">
                  {task.title}
                </span>
              </div>
            )
          })}
        </div>

        {/* RIGHT: Scrollable timeline */}
        <div ref={scrollRef} style={{ overflowX: 'auto', overflowY: 'hidden' }} className="custom-scrollbar relative">
          <div style={{ width: `${gridW}px`, minWidth: `${gridW}px` }}>
            {/* Date header */}
            <div className="h-10 flex border-b border-outline-variant/10 bg-surface">
              {days.map((day, i) => {
                const isToday = i === todayIndex
                const isFirst = day.getDate() === 1
                const isSun = day.getDay() === 0
                return (
                  <div
                    key={day.toISOString()}
                    className={`shrink-0 flex flex-col items-center justify-end pb-1 relative
                      ${isToday ? 'bg-primary/10' : isSun ? 'bg-surface/30' : ''}
                      ${isFirst ? 'border-l border-outline-variant/15' : ''}`}
                    style={{ width: `${colWidth}px` }}
                  >
                    {isFirst && (
                      <span className="absolute top-0.5 left-1 text-[7px] uppercase tracking-wider font-bold text-on-surface-variant/40">
                        {['Th1', 'Th2', 'Th3', 'Th4', 'Th5', 'Th6', 'Th7', 'Th8', 'Th9', 'Th10', 'Th11', 'Th12'][day.getMonth()]}
                      </span>
                    )}
                    <span className={`text-[9px] tabular-nums font-bold ${isToday ? 'text-primary' : isSun ? 'text-on-surface-variant/25' : 'text-on-surface-variant/50'}`}>
                      {formatDay(day)}
                    </span>
                  </div>
                )
              })}
            </div>

            {/* Task bar rows */}
            {sortedTasks.map((task) => {
              const { colStart } = getBarPosition(task)
              const overdue = isOverdue(task)

              const dStart = new Date(task.createdAt || startDate.getTime())
              dStart.setHours(0, 0, 0, 0)
              const taskStartMs = dStart.getTime()
              const taskEndMs = task.dueDate ? parseDateLocal(task.dueDate).getTime() + 86400000 : taskStartMs + 7 * 24 * 3600 * 1000

              const logs = (task.activityLogs || [])
                .filter(log => log.action === 'STATUS_CHANGE')
                .slice().sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
              const segments = []
              let currentStatus = logs.length > 0 ? (logs[0].details?.from || 'TODO') : task.status
              let currentStartMs = taskStartMs

              const MIN_VISUAL_DURATION = 4 * 3600 * 1000 // 4 hours minimum

              logs.forEach(log => {
                let logTime = Math.max(new Date(log.createdAt).getTime(), taskStartMs)
                if (logTime - currentStartMs < MIN_VISUAL_DURATION) {
                  logTime = currentStartMs + MIN_VISUAL_DURATION
                }
                if (logTime > currentStartMs) {
                  segments.push({ status: currentStatus, startMs: currentStartMs, endMs: logTime })
                }
                currentStatus = log.details?.to || task.status
                currentStartMs = logTime
              })

              const isDone = task.status === 'DONE' || task.status === 'CANCELLED'
              const completedMs = task.completedAt ? new Date(task.completedAt).getTime() : 0
              let actualEndMs
              if (isDone && completedMs > 0 && completedMs < taskEndMs) {
                actualEndMs = taskEndMs
              } else {
                const todayNoonMs = overdue
                  ? new Date(currentTime.getFullYear(), currentTime.getMonth(), currentTime.getDate(), 12).getTime()
                  : 0
                actualEndMs = Math.max(
                  taskEndMs,
                  overdue ? Math.max(currentTime.getTime(), todayNoonMs) : 0,
                  completedMs,
                  currentStartMs
                )
              }

              if (actualEndMs - currentStartMs < MIN_VISUAL_DURATION) {
                if (actualEndMs !== taskEndMs) {
                  actualEndMs = currentStartMs + (task.status === 'DONE' ? MIN_VISUAL_DURATION * 2 : MIN_VISUAL_DURATION)
                } else if (currentStartMs > actualEndMs) {
                  actualEndMs = currentStartMs
                }
              }

              if (currentStartMs < actualEndMs) {
                segments.push({ status: currentStatus, startMs: currentStartMs, endMs: Math.max(currentStartMs, actualEndMs) })
              }
              if (segments.length === 0) segments.push({ status: task.status, startMs: taskStartMs, endMs: actualEndMs })

              const hasOverduePortion = !!task.dueDate && actualEndMs > taskEndMs

              const renderSegments = segments.map(seg => {
                const s = Math.max(0, (seg.startMs - startDate.getTime()) / (1000 * 60 * 60 * 24))
                const e = Math.min(totalDays, (seg.endMs - startDate.getTime()) / (1000 * 60 * 60 * 24))
                return { status: seg.status, s, e }
              })

              const firstSeg = renderSegments[0] || { s: 0, e: 0 }
              const lastSeg = renderSegments[renderSegments.length - 1] || firstSeg
              
              const startPx = firstSeg.s * colWidth
              const endPx = lastSeg.e * colWidth
              const totalBarPx = Math.max(12, endPx - startPx)
              
              const overdueStartPx = Math.max(0, (taskEndMs - startDate.getTime()) / 86400000 * colWidth) - startPx

              return (
                <div key={task.id} className="h-9 relative border-b border-outline-variant/5 group">
                  {/* Background column shading */}
                  <div className="absolute inset-0 flex pointer-events-none">
                    {days.map((day, j) => (
                      <div
                        key={day.toISOString()}
                        className={`h-full border-r border-outline-variant/5 ${j === todayIndex ? 'bg-primary/5' : day.getDay() === 0 ? 'bg-surface/30' : ''}`}
                        style={{ width: `${colWidth}px` }}
                      />
                    ))}
                  </div>

                  {/* Today vertical marker (real-time position) */}
                  {todayIndex >= 0 && (
                    <div
                      className="absolute top-0 bottom-0 w-px bg-error/40 z-10 pointer-events-none"
                      style={{ 
                        left: `${todayIndex * colWidth + (currentTime.getHours() / 24 + currentTime.getMinutes() / 1440 + currentTime.getSeconds() / 86400) * colWidth}px` 
                      }}
                    />
                  )}

                  {/* Bar container with tooltip */}
                  <div
                    className={`absolute top-1.5 h-6 z-20 hover:brightness-110 transition-all cursor-default ${overdue ? 'animate-pulse' : ''}`}
                    style={{ left: `${startPx}px`, width: `${totalBarPx}px`, minWidth: '12px' }}
                    onMouseMove={(e) => setTooltip({ visible: true, x: e.clientX, y: e.clientY, task })}
                    onMouseLeave={() => setTooltip(prev => ({ ...prev, visible: false }))}
                  >
                    {/* Multi-colored status segments */}
                    <div className="absolute inset-0 flex flex-row overflow-hidden">
                      {renderSegments.map((seg) => {
                        const segPx = (seg.e - seg.s) * colWidth
                        const segStyle = STATUS_STYLE[seg.status] || STATUS_STYLE.TODO
                        if (segPx <= 0) return null
                        return (
                          <div
                            key={`${seg.status}-${seg.s}-${seg.e}`}
                            className="h-full border-r border-surface-container-lowest/30 last:border-0"
                            style={{ width: `${segPx}px`, backgroundColor: segStyle.bg }}
                          />
                        )
                      })}

                      {/* Overdue hatch pattern overlay */}
                      {hasOverduePortion && (
                        <div
                          className="absolute top-0 bottom-0 pointer-events-none"
                          style={{
                            background: OVERDUE_OVERLAY,
                            left: `${overdueStartPx}px`,
                            right: 0,
                            zIndex: 30
                          }}
                        />
                      )}
                    </div>
                  </div>

                  {/* External label — appears to the right of the bar */}
                  <div
                    className="absolute top-1.5 h-6 flex items-center pointer-events-none transition-opacity opacity-50 group-hover:opacity-100 z-10"
                    style={{ left: `${colStart * colWidth + totalBarPx + 8}px` }}
                  >
                    <span className="text-[10px] text-on-surface-variant font-medium whitespace-nowrap">{task.title}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {tooltip.visible && tooltip.task && (
        <GanttTooltip
          statusStyle={STATUS_STYLE}
          task={tooltip.task}
          x={tooltip.x}
          y={tooltip.y}
        />
      )}
    </Card>
  )
}
