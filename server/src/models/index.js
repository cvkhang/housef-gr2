import { sequelize } from '../config/database.js'
import User from './user.js'
import Project from './project.js'
import ProjectMember from './project-member.js'
import Task from './task.js'
import TaskEvidence from './task-evidence.js'
import TaskReview from './task-review.js'
import TaskComment from './task-comment.js'
import TaskAttachment from './task-attachment.js'
import Notification from './notification.js'
import ActivityLog from './activity-log.js'
import Customer from './customer.js'
import Contract from './contract.js'
import BoqItem from './boq-item.js'
import ChangeOrder from './change-order.js'
import ChangeOrderItem from './change-order-item.js'
import Design from './design.js'
import DesignVersion from './design-version.js'
import Acceptance from './acceptance.js'
import PaymentMilestone from './payment-milestone.js'
import Payment from './payment.js'
import MaterialRequest from './material-request.js'
import WarrantyRequest from './warranty-request.js'

// ============================================================================
// ASSOCIATIONS (Quan hệ giữa các bảng)
// ============================================================================

// --------------------------------------------------------------------------
// User <-> Project (qua Project Members – M:N)
// --------------------------------------------------------------------------
// KHÔNG còn User.hasMany(Project, { foreignKey: 'manager_id' }) 
// vì manager_id đã bị xóa. Trưởng/Phó DA derive từ project_members.
// --------------------------------------------------------------------------
User.belongsToMany(Project, { through: ProjectMember, foreignKey: 'user_id', as: 'projects' })
Project.belongsToMany(User, { through: ProjectMember, foreignKey: 'project_id', as: 'memberUsers' })

// Quan hệ trực tiếp để query ProjectMember kèm User info
User.hasMany(ProjectMember, { foreignKey: 'user_id', as: 'memberships' })
ProjectMember.belongsTo(User, { foreignKey: 'user_id', as: 'user' })
Project.hasMany(ProjectMember, { foreignKey: 'project_id', as: 'members' })
ProjectMember.belongsTo(Project, { foreignKey: 'project_id', as: 'project' })

// --------------------------------------------------------------------------
// Customer <-> Project
// --------------------------------------------------------------------------
Customer.hasMany(Project, { foreignKey: 'customer_id', as: 'projects' })
Project.belongsTo(Customer, { foreignKey: 'customer_id', as: 'customer' })
Customer.hasOne(User, { foreignKey: 'customer_id', as: 'account' })
User.belongsTo(Customer, { foreignKey: 'customer_id', as: 'customer' })

// --------------------------------------------------------------------------
// Project <-> Contract (1–1) <-> BoqItem
// --------------------------------------------------------------------------
Project.hasOne(Contract, { foreignKey: 'project_id', as: 'contract' })
Contract.belongsTo(Project, { foreignKey: 'project_id', as: 'project' })
Contract.belongsTo(User, { foreignKey: 'signed_by', as: 'signer' })
Contract.hasMany(BoqItem, { foreignKey: 'contract_id', as: 'items' })
BoqItem.belongsTo(Contract, { foreignKey: 'contract_id', as: 'contract' })

// --------------------------------------------------------------------------
// Contract <-> ChangeOrder <-> ChangeOrderItem
// --------------------------------------------------------------------------
Contract.hasMany(ChangeOrder, { foreignKey: 'contract_id', as: 'changeOrders' })
ChangeOrder.belongsTo(Contract, { foreignKey: 'contract_id', as: 'contract' })
ChangeOrder.hasMany(ChangeOrderItem, { foreignKey: 'change_order_id', as: 'items' })
ChangeOrderItem.belongsTo(ChangeOrder, { foreignKey: 'change_order_id', as: 'changeOrder' })
ChangeOrder.belongsTo(User, { foreignKey: 'created_by', as: 'creator' })
BoqItem.belongsTo(ChangeOrder, { foreignKey: 'change_order_id', as: 'changeOrder' })

// --------------------------------------------------------------------------
// User <-> Task (Assignee)
// --------------------------------------------------------------------------
User.hasMany(Task, { foreignKey: 'assignee_id', as: 'tasks' })
Task.belongsTo(User, { foreignKey: 'assignee_id', as: 'assignee' })

// --------------------------------------------------------------------------
// Project <-> Task
// --------------------------------------------------------------------------
Project.hasMany(Task, { foreignKey: 'project_id', as: 'tasks' })
Task.belongsTo(Project, { foreignKey: 'project_id', as: 'project' })

// --------------------------------------------------------------------------
// Task <-> TaskEvidence
// --------------------------------------------------------------------------
Task.hasMany(TaskEvidence, { foreignKey: 'task_id', as: 'evidences' })
TaskEvidence.belongsTo(Task, { foreignKey: 'task_id', as: 'task' })
User.hasMany(TaskEvidence, { foreignKey: 'uploaded_by', as: 'uploadedEvidences' })
TaskEvidence.belongsTo(User, { foreignKey: 'uploaded_by', as: 'uploader' })

// --------------------------------------------------------------------------
// Task <-> TaskAttachment
// --------------------------------------------------------------------------
Task.hasMany(TaskAttachment, { foreignKey: 'task_id', as: 'attachments' })
TaskAttachment.belongsTo(Task, { foreignKey: 'task_id', as: 'task' })
User.hasMany(TaskAttachment, { foreignKey: 'uploaded_by', as: 'uploadedAttachments' })
TaskAttachment.belongsTo(User, { foreignKey: 'uploaded_by', as: 'uploader' })

// --------------------------------------------------------------------------
// Task <-> TaskReview
// --------------------------------------------------------------------------
Task.hasMany(TaskReview, { foreignKey: 'task_id', as: 'reviews' })
TaskReview.belongsTo(Task, { foreignKey: 'task_id', as: 'task' })
User.hasMany(TaskReview, { foreignKey: 'reviewer_id', as: 'givenReviews' })
TaskReview.belongsTo(User, { foreignKey: 'reviewer_id', as: 'reviewer' })

// --------------------------------------------------------------------------
// Task <-> TaskComment
// --------------------------------------------------------------------------
Task.hasMany(TaskComment, { foreignKey: 'task_id', as: 'comments' })
TaskComment.belongsTo(Task, { foreignKey: 'task_id', as: 'task' })
User.hasMany(TaskComment, { foreignKey: 'author_id', as: 'comments' })
TaskComment.belongsTo(User, { foreignKey: 'author_id', as: 'author' })

// --------------------------------------------------------------------------
// User <-> Notification
// --------------------------------------------------------------------------
User.hasMany(Notification, { foreignKey: 'user_id', as: 'notifications' })
Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user' })

// --------------------------------------------------------------------------
// User <-> ActivityLog
// --------------------------------------------------------------------------
User.hasMany(ActivityLog, { foreignKey: 'user_id', as: 'activityLogs' })
ActivityLog.belongsTo(User, { foreignKey: 'user_id', as: 'user' })

// --------------------------------------------------------------------------
// Task <-> ActivityLog (Polymorphic)
// --------------------------------------------------------------------------
Task.hasMany(ActivityLog, { 
  foreignKey: 'entity_id', 
  constraints: false, 
  scope: { entity_type: 'TASK' }, 
  as: 'activityLogs' 
})
ActivityLog.belongsTo(Task, { 
  foreignKey: 'entity_id', 
  constraints: false, 
  as: 'task' 
})

// --------------------------------------------------------------------------
// Project <-> Design <-> DesignVersion
// --------------------------------------------------------------------------
Project.hasMany(Design, { foreignKey: 'project_id', as: 'designs' })
Design.belongsTo(Project, { foreignKey: 'project_id', as: 'project' })
Design.hasMany(DesignVersion, { foreignKey: 'design_id', as: 'versions' })
DesignVersion.belongsTo(Design, { foreignKey: 'design_id', as: 'design' })
DesignVersion.belongsTo(User, { foreignKey: 'uploaded_by', as: 'uploader' })

Contract.hasMany(Acceptance, { foreignKey: 'contract_id', as: 'acceptances' })
Acceptance.belongsTo(Contract, { foreignKey: 'contract_id', as: 'contract' })
Contract.hasMany(PaymentMilestone, { foreignKey: 'contract_id', as: 'paymentMilestones' })
PaymentMilestone.belongsTo(Contract, { foreignKey: 'contract_id', as: 'contract' })
PaymentMilestone.belongsTo(Acceptance, { foreignKey: 'acceptance_id', as: 'acceptance' })
PaymentMilestone.hasMany(Payment, { foreignKey: 'milestone_id', as: 'payments' })
Payment.belongsTo(PaymentMilestone, { foreignKey: 'milestone_id', as: 'milestone' })
Payment.belongsTo(User, { foreignKey: 'received_by', as: 'receiver' })

MaterialRequest.belongsTo(Project, { foreignKey: 'project_id', as: 'project' })
MaterialRequest.belongsTo(BoqItem, { foreignKey: 'boq_item_id', as: 'item' })
MaterialRequest.belongsTo(User, { foreignKey: 'requested_by', as: 'requester' })

Project.belongsTo(Acceptance, { foreignKey: 'warranty_acceptance_id', as: 'warrantyAcceptance' })
WarrantyRequest.belongsTo(Project, { foreignKey: 'project_id', as: 'project' })
WarrantyRequest.belongsTo(User, { foreignKey: 'requested_by', as: 'requester' })
WarrantyRequest.hasOne(Task, { foreignKey: 'warranty_request_id', as: 'activeTask' })
Task.belongsTo(WarrantyRequest, { foreignKey: 'warranty_request_id', as: 'warrantyRequest' })

export {
  WarrantyRequest,
  MaterialRequest,
  Acceptance,
  PaymentMilestone,
  Payment,
  sequelize,
  User,
  Project,
  ProjectMember,
  Task,
  TaskEvidence,
  TaskAttachment,
  TaskReview,
  TaskComment,
  Notification,
  ActivityLog,
  Customer,
  Contract,
  BoqItem,
  ChangeOrder,
  ChangeOrderItem,
  Design,
  DesignVersion,
}
