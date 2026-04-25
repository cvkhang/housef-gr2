import '../config/env.js'
import { sequelize, Project, Task, User, ActivityLog } from '../models/index.js'

async function runSeed() {
  console.log('🌱 Bắt đầu seed data cho Văn phòng Techcorp...')

  // 1. Find the project
  const project = await Project.findOne({ where: { name: 'Văn phòng TechCorp' } }) 
    || await Project.findOne()

  if (!project) {
    console.log('No project found.')
    process.exit(1)
  }

  console.log(`Found project: ${project.name} (ID: ${project.id})`)

  // 2. Find some users
  const users = await User.findAll({ limit: 3 })
  if (users.length === 0) {
    console.log('No users found.')
    process.exit(1)
  }
  const userIds = users.map(u => u.id)
  const getRandomUser = () => userIds[Math.floor(Math.random() * userIds.length)]

  const getPastDate = (daysAgo) => {
    const d = new Date()
    d.setDate(d.getDate() - daysAgo)
    return d
  }

  const tasksToCreate = [
    {
      title: 'Khảo sát hiện trạng & Lấy yêu cầu VP Techcorp',
      department: 'DESIGN',
      priority: 'HIGH',
      dayStartOffset: 12,
      timeline: [
        { day: 12, to: 'IN_PROGRESS' },
        { day: 11, to: 'PENDING_REVIEW' },
        { day: 10, to: 'DONE' }
      ]
    },
    {
      title: 'Thiết kế bản vẽ 2D/3D mặt bằng',
      department: 'DESIGN',
      priority: 'HIGH',
      dayStartOffset: 10,
      timeline: [
        { day: 10, to: 'IN_PROGRESS' },
        { day: 6, to: 'PENDING_REVIEW' },
        { day: 5, to: 'DONE' }
      ]
    },
    {
      title: 'Trình bày thiết kế và chốt phương án',
      department: 'DESIGN',
      priority: 'URGENT',
      dayStartOffset: 5,
      timeline: [
        { day: 5, to: 'IN_PROGRESS' },
        { day: 4, to: 'PENDING_REVIEW' },
        { day: 3, to: 'DONE' }
      ]
    },
    {
      title: 'Thi công vách ngăn thạch cao',
      department: 'CONSTRUCTION',
      priority: 'MEDIUM',
      dayStartOffset: 2,
      timeline: [
        { day: 2, to: 'IN_PROGRESS' }
      ]
    },
    {
      title: 'Chạy hệ thống điện mạng âm sàn Techcorp',
      department: 'TECHNICAL',
      priority: 'HIGH',
      dayStartOffset: 3,
      timeline: [
        { day: 3, to: 'IN_PROGRESS' },
        { day: 1, to: 'PENDING_REVIEW' }
      ]
    },
    {
      title: 'Lắp đặt bàn ghế văn phòng làm việc',
      department: 'CONSTRUCTION',
      priority: 'LOW',
      dayStartOffset: 0,
      timeline: []
    },
    {
      title: 'Kiểm tra chất lượng & Bàn giao toàn bộ',
      department: 'TECHNICAL',
      priority: 'HIGH',
      dayStartOffset: -5,
      timeline: []
    }
  ]

  for (const tConfig of tasksToCreate) {
    const createdAt = getPastDate(tConfig.dayStartOffset)
    const dueDate = getPastDate(tConfig.dayStartOffset - 3)
    
    let currentStatus = 'TODO'
    let completedAt = null
    let submittedAt = null

    if (tConfig.timeline.length > 0) {
      currentStatus = tConfig.timeline[tConfig.timeline.length - 1].to
      if (currentStatus === 'DONE') completedAt = getPastDate(tConfig.timeline[tConfig.timeline.length - 1].day)
      if (currentStatus === 'PENDING_REVIEW') submittedAt = getPastDate(tConfig.timeline[tConfig.timeline.length - 1].day)
    }

    const task = await Task.create({
      projectId: project.id,
      title: tConfig.title,
      description: 'Demo task for Gantt Chart.',
      assigneeId: getRandomUser(),
      department: tConfig.department,
      priority: tConfig.priority,
      status: currentStatus,
      dueDate: dueDate,
      createdAt: createdAt,
      submittedAt: submittedAt,
      completedAt: completedAt
    })

    let lastStatus = 'TODO'
    for (const log of tConfig.timeline) {
      const logDate = getPastDate(log.day)
      
      const activity = await ActivityLog.create({
        userId: getRandomUser(),
        action: 'STATUS_CHANGE',
        entityType: 'TASK',
        entityId: task.id,
        details: { from: lastStatus, to: log.to, title: tConfig.title },
        createdAt: logDate
      })
      lastStatus = log.to
    }

    console.log(`Created Task: ${task.title} (Status: ${currentStatus})`)
  }

  console.log('Seeding complete.')
  process.exit(0)
}

runSeed().catch(err => {
  console.error(err)
  process.exit(1)
})
