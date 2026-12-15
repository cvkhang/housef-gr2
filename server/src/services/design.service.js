import { Op } from 'sequelize'
import { sequelize, ActivityLog, Design, DesignVersion, Notification, User } from '../models/index.js'
import AppError from '../utils/app-error.js'
import {
  assertCanManageProject, assertCanUploadDesign, assertCanViewProject, assertCustomerOwnsProject, getProjectManagerIds, getProjectRole,
} from '../utils/project-auth.js'
import { logActivity } from './activity.service.js'
import { signPaths, uploadFile, withSignedUrls } from './storage.service.js'

const VERSION_FIELDS = [
  'id', 'versionNo', 'filePath', 'fileName', 'fileType', 'fileSize', 'note', 'status',
  'decidedAt', 'decisionVia', 'decisionNote', 'createdAt',
]

const notFound = () => new AppError(404, 'Không tìm thấy bản thiết kế', 'DESIGN_NOT_FOUND')
const versionNotFound = () => new AppError(404, 'Không tìm thấy phiên bản thiết kế', 'DESIGN_VERSION_NOT_FOUND')

const findDesign = async (id) => {
  const design = await Design.findByPk(id)
  if (!design) throw notFound()
  return design
}

// Phiên bản mới nhất của mỗi bản vẽ, cho danh sách (một truy vấn cho cả trang).
const latestVersions = async (designIds) => {
  if (designIds.length === 0) return new Map()
  const rows = await DesignVersion.findAll({
    where: {
      designId: designIds,
      [Op.and]: sequelize.literal(
        '"DesignVersion"."version_no" = (SELECT MAX(v.version_no) FROM design_versions v WHERE v.design_id = "DesignVersion"."design_id" AND v.deleted_at IS NULL)',
      ),
    },
    attributes: ['id', 'designId', 'versionNo', 'status', 'createdAt', 'decidedAt'],
  })
  return new Map(rows.map((v) => [v.designId, v.toJSON()]))
}

const listForProject = async (projectId, { page = 1, limit = 20 }) => {
  const { count, rows } = await Design.findAndCountAll({
    where: { projectId },
    attributes: ['id', 'title', 'description', 'createdAt'],
    order: [['createdAt', 'DESC'], ['id', 'DESC']],
    limit,
    offset: (page - 1) * limit,
  })
  const latest = await latestVersions(rows.map((d) => d.id))
  return {
    designs: rows.map((d) => ({ ...d.toJSON(), latestVersion: latest.get(d.id) ?? null })),
    total: count,
    page,
    totalPages: Math.ceil(count / limit),
  }
}

const loadVersions = async (designId, { withUploader }) => {
  const versions = await DesignVersion.findAll({
    where: { designId },
    attributes: [...VERSION_FIELDS, ...(withUploader ? ['decisionEvidencePath'] : [])],
    include: withUploader ? [{ model: User, as: 'uploader', attributes: ['id', 'fullName'] }] : [],
    order: [['versionNo', 'DESC']],
  })
  return versions.map((v) => v.toJSON())
}

// ---------------------------------------------------------------------------
// Nội bộ
// ---------------------------------------------------------------------------

// Giao diện dùng để ẩn/hiện nút; server vẫn kiểm lại ở từng thao tác.
const permissionsFor = async (projectId, user) => {
  if (user.role === 'ADMIN') return { canUpload: true, canDecide: true }
  const role = await getProjectRole(projectId, user.userId)
  return { canUpload: ['LEAD', 'DEPUTY', 'DESIGNER'].includes(role), canDecide: ['LEAD', 'DEPUTY'].includes(role) }
}

export const listDesigns = async (projectId, query, user) => {
  await assertCanViewProject(projectId, user)
  const [data, permissions] = await Promise.all([listForProject(projectId, query), permissionsFor(projectId, user)])
  return { ...data, permissions }
}

export const getDesign = async (id, user) => {
  const design = await findDesign(id)
  await assertCanViewProject(design.projectId, user)

  const [versions, history, permissions] = await Promise.all([
    loadVersions(design.id, { withUploader: true }),
    ActivityLog.findAll({
      where: { entityType: 'DESIGN', entityId: design.id },
      attributes: ['id', 'action', 'details', 'createdAt'],
      include: [{ model: User, as: 'user', attributes: ['id', 'fullName'] }],
      order: [['createdAt', 'DESC'], ['id', 'DESC']],
    }),
    permissionsFor(design.projectId, user),
  ])
  // Ký URL tệp bản vẽ và ảnh bằng chứng ghi nhận thay khách trong một lần gọi Storage.
  const urls = await signPaths(versions.flatMap((v) => [v.filePath, v.decisionEvidencePath]))
  return {
    ...design.toJSON(),
    versions: versions.map(({ filePath, decisionEvidencePath, ...v }) => ({
      ...v,
      fileUrl: urls.get(filePath) ?? null,
      decisionEvidenceUrl: urls.get(decisionEvidencePath) ?? null,
    })),
    history: history.map((h) => h.toJSON()),
    permissions,
  }
}

// Tải phiên bản mới thì gửi khách duyệt luôn; phiên bản trước còn đang chờ thì thay thế.
// Tệp đã tải lên Storage trước transaction để không giữ khoá trong lúc tải.
const addVersion = async (design, { filePath, file, note }, user, transaction) => {
  const last = await DesignVersion.findOne({
    where: { designId: design.id },
    order: [['versionNo', 'DESC']],
    paranoid: false,
    lock: transaction.LOCK.UPDATE,
    transaction,
  })
  if (last?.status === 'PENDING_CUSTOMER') await last.update({ status: 'SUPERSEDED' }, { transaction })

  return DesignVersion.create({
    designId: design.id,
    versionNo: (last?.versionNo ?? 0) + 1,
    filePath,
    fileName: file.originalname,
    fileType: file.mimetype,
    fileSize: file.size,
    note: note ?? null,
    uploadedBy: user.userId,
  }, { transaction })
}

export const createDesign = async (projectId, { title, description, note }, file, user) => {
  await assertCanUploadDesign(projectId, user)
  const filePath = await uploadFile(`projects/${projectId}/designs`, file)
  const { design, version } = await sequelize.transaction(async (transaction) => {
    const created = await Design.create({ projectId, title, description, createdBy: user.userId }, { transaction })
    return { design: created, version: await addVersion(created, { filePath, file, note }, user, transaction) }
  })
  await logActivity(user.userId, 'CREATE', 'DESIGN', design.id, { title, versionNo: version.versionNo })
  return getDesign(design.id, user)
}

export const uploadVersion = async (designId, { note }, file, user) => {
  const design = await findDesign(designId)
  await assertCanUploadDesign(design.projectId, user)
  const filePath = await uploadFile(`projects/${design.projectId}/designs`, file)
  const version = await sequelize.transaction((transaction) => addVersion(design, { filePath, file, note }, user, transaction))
  await logActivity(user.userId, 'UPLOAD_VERSION', 'DESIGN', design.id, { title: design.title, versionNo: version.versionNo, note })
  return getDesign(design.id, user)
}

// Khoá phiên bản, kiểm quyền rồi kiểm đây là phiên bản mới nhất đang chờ khách.
const decide = async (versionId, authorize, decision) => {
  const result = await sequelize.transaction(async (transaction) => {
    const version = await DesignVersion.findByPk(versionId, { transaction, lock: transaction.LOCK.UPDATE })
    if (!version) throw versionNotFound()
    const design = await Design.findByPk(version.designId, { transaction })
    if (!design) throw versionNotFound()
    await authorize(design)
    if (version.status !== 'PENDING_CUSTOMER') {
      throw new AppError(409, 'Chỉ duyệt được phiên bản mới nhất đang chờ khách duyệt', 'DESIGN_VERSION_INVALID_STATUS')
    }
    await version.update({ decidedAt: new Date(), ...decision }, { transaction })
    return { version, design }
  })
  const { version, design } = result
  await logActivity(decision.decidedBy, decision.status === 'APPROVED' ? 'APPROVE' : 'REQUEST_CHANGES', 'DESIGN', design.id, {
    title: design.title,
    versionNo: version.versionNo,
    via: decision.decisionVia,
    note: decision.decisionNote,
    evidencePath: decision.decisionEvidencePath ?? null,
  })
  return { version, design }
}

const statusFor = (approved) => (approved ? 'APPROVED' : 'CHANGES_REQUESTED')

// QĐ-21: Trưởng/Phó ghi nhận thay khách, bắt buộc ghi khách đồng ý bằng cách nào, ảnh bằng chứng tuỳ chọn.
export const decideOnBehalf = async (versionId, approved, { note }, file, user) => {
  // Kiểm quyền trước khi tải tệp để người không có quyền không đẩy được tệp lên Storage.
  const existing = await DesignVersion.findByPk(versionId, { include: [{ model: Design, as: 'design', attributes: ['projectId'] }] })
  if (!existing) throw versionNotFound()
  await assertCanManageProject(existing.design.projectId, user, 'Chỉ Trưởng/Phó dự án được ghi nhận thay khách')
  const evidencePath = file ? await uploadFile(`projects/${existing.design.projectId}/designs`, file) : null

  const { design } = await decide(
    versionId,
    (d) => assertCanManageProject(d.projectId, user),
    { status: statusFor(approved), decidedBy: user.userId, decisionVia: 'ON_BEHALF', decisionNote: note, decisionEvidencePath: evidencePath },
  )
  return getDesign(design.id, user)
}

// ---------------------------------------------------------------------------
// Cổng khách hàng
// ---------------------------------------------------------------------------

export const listDesignsForCustomer = async (projectId, query, user) => {
  await assertCustomerOwnsProject(projectId, user)
  return listForProject(projectId, query)
}

// Khách thấy mọi phiên bản (để so v1, v2…) nhưng không thấy người tải, ảnh bằng chứng nội bộ.
export const getDesignForCustomer = async (id, user) => {
  const design = await findDesign(id)
  await assertCustomerOwnsProject(design.projectId, user)
  const versions = await withSignedUrls(await loadVersions(design.id, { withUploader: false }))
  return { id: design.id, title: design.title, description: design.description, projectId: design.projectId, versions }
}

export const decideAsCustomer = async (versionId, approved, { note }, user) => {
  const { design } = await decide(
    versionId,
    (d) => assertCustomerOwnsProject(d.projectId, user),
    { status: statusFor(approved), decidedBy: user.userId, decisionVia: 'CUSTOMER', decisionNote: note ?? null },
  )

  const managerIds = await getProjectManagerIds(design.projectId)
  if (managerIds.length > 0) {
    await Notification.bulkCreate(managerIds.map((userId) => ({
      userId,
      type: 'DESIGN_DECIDED',
      title: approved ? `Khách đã duyệt bản thiết kế "${design.title}"` : `Khách yêu cầu sửa bản thiết kế "${design.title}"`,
      message: note ?? null,
      referenceType: 'PROJECT',
      referenceId: design.projectId,
    })))
  }
  return getDesignForCustomer(design.id, user)
}

// Số bản vẽ đang chờ khách duyệt, cho trang tổng quan của cổng.
export const countPendingDesigns = (projectId) =>
  DesignVersion.count({
    where: { status: 'PENDING_CUSTOMER' },
    include: [{ model: Design, as: 'design', attributes: [], where: { projectId } }],
  })
