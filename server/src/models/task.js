import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database.js'

class Task extends Model {}

Task.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    projectId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'project_id',
    },
    warrantyRequestId: { type: DataTypes.INTEGER },
    title: {
      type: DataTypes.STRING(300),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
    },
    assigneeId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'assignee_id',
    },
    department: {
      type: DataTypes.ENUM('DESIGN', 'TECHNICAL', 'CONSTRUCTION'),
      allowNull: true,
    },
    dueDate: {
      type: DataTypes.DATEONLY,
      field: 'due_date',
    },
    priority: {
      type: DataTypes.ENUM('LOW', 'MEDIUM', 'HIGH', 'URGENT'),
      allowNull: false,
      defaultValue: 'MEDIUM',
    },
    status: {
      type: DataTypes.ENUM('TODO', 'IN_PROGRESS', 'PENDING_REVIEW', 'DONE', 'CANCELLED'),
      allowNull: false,
      defaultValue: 'TODO',
    },
    rejectionCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'rejection_count',
    },
    submittedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'submitted_at',
    },
    completedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'completed_at',
    },
  },
  {
    sequelize,
    modelName: 'Task',
    tableName: 'tasks',
    paranoid: true,
  }
)

export default Task
