import { sequelize, User, Project, ProjectMember, Task, TaskEvidence, TaskReview, TaskComment } from '../src/models/index.js';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
dotenv.config();

async function seed() {
  try {
    console.log('🌱 Tạo dữ liệu mẫu...');
    
    console.log('👤 Tạo người dùng...');
    const defaultPassword = bcrypt.hashSync('123456', 10);
    const admin = await User.create({
      password: defaultPassword,
      fullName: 'Nguyễn Văn Admin',
      email: 'admin@housef.com',
      phone: '0901000001',
      position: 'Quản trị hệ thống',
      role: 'ADMIN',
      status: 'ACTIVE'
    });

    const managers = [];
    const managerData = [
      { fullName: 'Trần Thị Manager', email: 'manager1@housef.com', phone: '0901000002', position: 'Kiến trúc sư trưởng', department: 'DESIGN' },
      { fullName: 'Lê Hoàng Manager', email: 'manager2@housef.com', phone: '0901000003', position: 'Kỹ sư xây dựng', department: 'CONSTRUCTION' },
    ];
    for (const data of managerData) {
      const m = await User.create({ password: defaultPassword, ...data, role: 'MANAGER', status: 'ACTIVE' });
      managers.push(m);
    }

    const staffs = [];
    const staffData = [
      { fullName: 'Phạm Minh Thiết Kế', email: 'staff1@housef.com', phone: '0901000004', position: 'Thiết kế nội thất', department: 'DESIGN' },
      { fullName: 'Võ Thanh Thợ Mộc', email: 'staff2@housef.com', phone: '0901000005', position: 'Thợ mộc', department: 'CONSTRUCTION' },
      { fullName: 'Đỗ Quốc Thợ Điện', email: 'staff3@housef.com', phone: '0901000006', position: 'Thợ điện', department: 'TECHNICAL' },
      { fullName: 'Ngô Thị Giám Sát', email: 'staff4@housef.com', phone: '0901000007', position: 'Giám sát công trình', department: 'CONSTRUCTION' },
      { fullName: 'Hoàng Anh KTS', email: 'staff5@housef.com', phone: '0901000008', position: 'Kiến trúc sư nội thất', department: 'DESIGN' },
    ];
    for (const data of staffData) {
      const s = await User.create({ password: defaultPassword, ...data, role: 'STAFF', status: 'ACTIVE' });
      staffs.push(s);
    }

    const bod = await User.create({
      password: defaultPassword,
      fullName: 'Bùi Đại Giám Đốc',
      email: 'bod@housef.com',
      phone: '0901000009',
      position: 'Giám đốc điều hành',
      role: 'BOD',
      status: 'ACTIVE'
    });

    // 2. Tạo Dự án (KHÔNG CÓ managerId)
    console.log('🏗️ Tạo dự án...');
    const p1 = await Project.create({
      name: 'Biệt thự Thảo Điền',
      description: 'Thiết kế và thi công nội thất biệt thự 3 tầng',
      clientName: 'Anh Nguyễn Hoàng',
      clientPhone: '0912345678',
      clientEmail: 'hoang@gmail.com',
      address: '123 Xuân Thủy, P. Thảo Điền, TP. Thủ Đức',
      projectType: 'RESIDENTIAL',
      budget: 1500000000,
      startDate: '2026-05-01',
      endDate: '2026-08-01',
      status: 'IN_PROGRESS'
    });

    const p2 = await Project.create({
      name: 'Văn phòng TechCorp',
      description: 'Thiết kế nội thất văn phòng 500m2',
      clientName: 'Chị Lê Thu Hà',
      clientPhone: '0987654321',
      address: '456 Nguyễn Huệ, Q.1, TP.HCM',
      projectType: 'OFFICE',
      budget: 800000000,
      startDate: '2026-06-01',
      endDate: '2026-09-01',
      status: 'PLANNING'
    });

    // 3. Thành viên dự án (role mới)
    console.log('👥 Thêm thành viên...');
    await ProjectMember.create({ projectId: p1.id, userId: managers[0].id, roleInProject: 'LEAD' });
    await ProjectMember.create({ projectId: p1.id, userId: managers[1].id, roleInProject: 'DEPUTY' });
    await ProjectMember.create({ projectId: p1.id, userId: staffs[0].id, roleInProject: 'DESIGNER' });
    await ProjectMember.create({ projectId: p1.id, userId: staffs[1].id, roleInProject: 'WORKER' });
    await ProjectMember.create({ projectId: p1.id, userId: staffs[3].id, roleInProject: 'SUPERVISOR' });

    await ProjectMember.create({ projectId: p2.id, userId: managers[1].id, roleInProject: 'LEAD' });
    await ProjectMember.create({ projectId: p2.id, userId: staffs[2].id, roleInProject: 'WORKER' });

    // 4. Công việc
    console.log('📝 Tạo công việc...');
    const t1 = await Task.create({
      projectId: p1.id,
      title: 'Khảo sát hiện trạng mặt bằng',
      description: 'Đo đạc và chụp ảnh hiện trạng',
      assigneeId: staffs[0].id,
      department: 'DESIGN',
      dueDate: '2026-05-05',
      priority: 'HIGH',
      status: 'DONE',
      completedAt: new Date(),
    });

    const t2 = await Task.create({
      projectId: p1.id,
      title: 'Thi công điện nước âm tường',
      description: 'Lắp đặt hệ thống M&E',
      assigneeId: staffs[1].id,
      department: 'CONSTRUCTION',
      dueDate: '2026-05-20',
      priority: 'URGENT',
      status: 'IN_PROGRESS'
    });

    // 5. Minh chứng & Đánh giá
    console.log('🔍 Tạo minh chứng & đánh giá...');
    await TaskEvidence.create({
      taskId: t1.id,
      fileUrl: 'https://example.com/photo1.jpg',
      fileType: 'image/jpeg',
      fileName: 'hien-trang-1.jpg',
      fileSize: 1024000,
      uploadedBy: staffs[0].id
    });

    await TaskReview.create({
      taskId: t1.id,
      reviewerId: managers[0].id,
      verdict: 'APPROVED',
      qualityScore: 5,
      evidenceScore: 4,
      comment: 'Làm tốt, số đo rõ ràng'
    });

    // 6. Bình luận
    await TaskComment.create({
      taskId: t2.id,
      authorId: staffs[1].id,
      content: 'Đã nhập vật tư xong, chuẩn bị thi công'
    });

    console.log('✨ Hoàn tất tạo dữ liệu mẫu!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Lỗi:', err);
    process.exit(1);
  }
}

seed();
