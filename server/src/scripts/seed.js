import '../config/env.js'
import bcrypt from 'bcryptjs'
import {
  sequelize,
  User,
  Project,
  ProjectMember,
  Task,
  TaskReview,
  ActivityLog
} from '../models/index.js'

async function runSeed() {
  console.log('🌱 Bắt đầu tạo dữ liệu mẫu...')
  
  try {
    // 1. Xóa và tạo lại tất cả bảng
    await sequelize.sync({ force: true })
    console.log('✅ Đã tạo lại tất cả bảng.')

    // 2. Biến cục bộ
    const defaultPassword = 'password123'
    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(defaultPassword, salt)

    // 3. Tạo Người dùng
    console.log('👤 Tạo người dùng...')
    const usersData = [
      { email: 'admin@housef.vn', fullName: 'Nguyễn Văn Admin', phone: '0901000001', position: 'Quản trị hệ thống', role: 'ADMIN', department: null, status: 'ACTIVE', password: hashedPassword },
      { email: 'bod@housef.vn', fullName: 'Bùi Đại Giám Đốc', phone: '0901000009', position: 'Giám đốc điều hành', role: 'BOD', department: null, status: 'ACTIVE', password: hashedPassword },
      { email: 'manager1@housef.vn', fullName: 'Trần Thị Manager', phone: '0901000002', position: 'Kiến trúc sư trưởng', role: 'MANAGER', department: 'DESIGN', status: 'ACTIVE', password: hashedPassword },
      { email: 'manager2@housef.vn', fullName: 'Lê Hoàng Manager', phone: '0901000003', position: 'Kỹ sư xây dựng', role: 'MANAGER', department: 'CONSTRUCTION', status: 'ACTIVE', password: hashedPassword },
      { email: 'designer1@housef.vn', fullName: 'Phạm Minh Thiết Kế', phone: '0901000004', position: 'Thiết kế nội thất', role: 'STAFF', department: 'DESIGN', status: 'ACTIVE', password: hashedPassword },
      { email: 'worker1@housef.vn', fullName: 'Võ Thanh Thợ Mộc', phone: '0901000005', position: 'Thợ mộc', role: 'STAFF', department: 'CONSTRUCTION', status: 'ACTIVE', password: hashedPassword },
      { email: 'worker2@housef.vn', fullName: 'Đỗ Quốc Thợ Điện', phone: '0901000006', position: 'Thợ điện', role: 'STAFF', department: 'TECHNICAL', status: 'ACTIVE', password: hashedPassword },
      { email: 'supervisor1@housef.vn', fullName: 'Ngô Thị Giám Sát', phone: '0901000007', position: 'Giám sát công trình', role: 'STAFF', department: 'CONSTRUCTION', status: 'ACTIVE', password: hashedPassword },
      { email: 'designer2@housef.vn', fullName: 'Hoàng Anh KTS', phone: '0901000008', position: 'Kiến trúc sư nội thất', role: 'STAFF', department: 'DESIGN', status: 'ACTIVE', password: hashedPassword },
    ]
    const createdUsers = await User.bulkCreate(usersData, { returning: true })
    
    const getId = (match) => createdUsers.find(u => u.email.includes(match)).id
    const adminId = getId('admin')
    const manager1Id = getId('manager1')
    const manager2Id = getId('manager2')
    const designer1Id = getId('designer1')
    const worker1Id = getId('worker1')
    const worker2Id = getId('worker2')
    const supervisor1Id = getId('supervisor1')
    const designer2Id = getId('designer2')

    // 4. Tạo Dự án (KHÔNG CÓ managerId)
    console.log('🏗️ Tạo dự án...')
    const projectsData = [
      {
        name: 'Biệt thự Thảo Điền',
        description: 'Thiết kế và thi công nội thất biệt thự 3 tầng khu Thảo Điền, phong cách hiện đại tối giản.',
        clientName: 'Anh Nguyễn Hoàng',
        clientPhone: '0912345678',
        clientEmail: 'hoang.nguyen@gmail.com',
        address: '123 Đường Xuân Thủy, P. Thảo Điền, TP. Thủ Đức, TP.HCM',
        projectType: 'RESIDENTIAL',
        budget: 1500000000,
        status: 'IN_PROGRESS',
        startDate: new Date('2026-03-01'),
        endDate: new Date('2026-08-30'),
      },
      {
        name: 'Văn phòng TechCorp',
        description: 'Thiết kế nội thất văn phòng 500m2, phong cách công nghệ hiện đại.',
        clientName: 'Chị Lê Thu Hà',
        clientPhone: '0987654321',
        clientEmail: 'ha.le@techcorp.vn',
        address: '456 Nguyễn Huệ, Q.1, TP.HCM',
        projectType: 'OFFICE',
        budget: 800000000,
        status: 'PLANNING',
        startDate: new Date('2026-05-01'),
        endDate: new Date('2026-09-30'),
      },
      {
        name: 'Showroom Green Living',
        description: 'Thiết kế showroom nội thất xanh, tập trung vật liệu bền vững.',
        clientName: 'Công ty Green Living Co.',
        clientPhone: '02812345678',
        clientEmail: 'info@greenliving.vn',
        address: '789 Đường Cộng Hòa, Q. Tân Bình, TP.HCM',
        projectType: 'COMMERCIAL',
        budget: 2000000000,
        status: 'IN_PROGRESS',
        startDate: new Date('2026-03-15'),
        endDate: new Date('2026-06-15'),
      },
    ]
    const createdProjects = await Project.bulkCreate(projectsData, { returning: true })
    const project1Id = createdProjects[0].id
    const project2Id = createdProjects[1].id
    const project3Id = createdProjects[2].id

    // 5. Tạo Thành viên Dự án (với role mới)
    console.log('👥 Tạo thành viên dự án...')
    await ProjectMember.bulkCreate([
      // Dự án 1: Biệt thự Thảo Điền
      { projectId: project1Id, userId: manager1Id, roleInProject: 'LEAD' },
      { projectId: project1Id, userId: manager2Id, roleInProject: 'DEPUTY' },
      { projectId: project1Id, userId: designer1Id, roleInProject: 'DESIGNER' },
      { projectId: project1Id, userId: worker1Id, roleInProject: 'WORKER' },
      { projectId: project1Id, userId: worker2Id, roleInProject: 'WORKER' },
      { projectId: project1Id, userId: supervisor1Id, roleInProject: 'SUPERVISOR' },

      // Dự án 2: Văn phòng TechCorp (manager2 = LEAD ở dự án khác)
      { projectId: project2Id, userId: manager2Id, roleInProject: 'LEAD' },
      { projectId: project2Id, userId: designer2Id, roleInProject: 'DESIGNER' },
      { projectId: project2Id, userId: worker1Id, roleInProject: 'WORKER' },

      // Dự án 3: Showroom Green Living
      { projectId: project3Id, userId: manager1Id, roleInProject: 'LEAD' },
      { projectId: project3Id, userId: supervisor1Id, roleInProject: 'SUPERVISOR' },
      { projectId: project3Id, userId: designer1Id, roleInProject: 'DESIGNER' },
      { projectId: project3Id, userId: worker2Id, roleInProject: 'WORKER' },
    ])

    // 6. Tạo Công việc mẫu
    console.log('📝 Tạo công việc...')
    const tasksData = [
      { title: 'Thiết kế bản vẽ mặt bằng tầng 1', description: 'Bao gồm phòng khách, bếp, phòng ăn. Phong cách minimalist.', status: 'IN_PROGRESS', priority: 'HIGH', department: 'DESIGN', dueDate: new Date('2026-04-20'), projectId: project1Id, assigneeId: designer1Id },
      { title: 'Lắp đặt hệ thống điện tầng 1', description: 'Theo bản vẽ kỹ thuật đã duyệt.', status: 'TODO', priority: 'MEDIUM', department: 'TECHNICAL', dueDate: new Date('2026-05-15'), projectId: project1Id, assigneeId: worker2Id },
      { title: 'Đóng tủ bếp gỗ walnut', description: 'Kích thước 3.2m x 0.6m x 2.4m. Gỗ walnut nhập khẩu.', status: 'TODO', priority: 'HIGH', department: 'CONSTRUCTION', dueDate: new Date('2026-06-01'), projectId: project1Id, assigneeId: worker1Id },
      { title: 'Giám sát thi công phòng khách', description: 'Kiểm tra tiến độ và chất lượng thi công hàng tuần.', status: 'IN_PROGRESS', priority: 'MEDIUM', department: 'CONSTRUCTION', dueDate: new Date('2026-07-30'), projectId: project1Id, assigneeId: supervisor1Id },
      { title: 'Thiết kế concept showroom', description: 'Concept xanh, tái chế, eco-friendly.', status: 'PENDING_REVIEW', priority: 'URGENT', department: 'DESIGN', dueDate: new Date('2026-04-15'), projectId: project3Id, assigneeId: designer1Id },
      { title: 'Lắp đặt hệ thống chiếu sáng', description: 'LED tiết kiệm năng lượng, điều chỉnh màu sắc.', status: 'TODO', priority: 'HIGH', department: 'TECHNICAL', dueDate: new Date('2026-05-20'), projectId: project3Id, assigneeId: worker2Id },
    ]
    await Task.bulkCreate(tasksData, { returning: true })

    // 7. Tạo nhật ký hoạt động
    console.log('🔍 Tạo nhật ký...')
    await ActivityLog.bulkCreate([
      { action: 'CREATE', entityType: 'PROJECT', entityId: project1Id, userId: adminId, details: { project_name: 'Biệt thự Thảo Điền' } },
      { action: 'CREATE', entityType: 'PROJECT', entityId: project3Id, userId: adminId, details: { project_name: 'Showroom Green Living' } },
    ])

    console.log('✨ Hoàn tất tạo dữ liệu mẫu!')
    process.exit(0)

  } catch (err) {
    console.error('❌ Lỗi khi tạo dữ liệu mẫu:', err)
    process.exit(1)
  }
}

runSeed()
