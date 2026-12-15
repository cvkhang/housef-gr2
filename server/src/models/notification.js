import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database.js'

class Notification extends Model {}

Notification.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'user_id',
    },
    type: {
      type: DataTypes.ENUM(
        'TASK_ASSIGNED',
        'TASK_STATUS_CHANGED',
        'EVIDENCE_UPLOADED',
        'REVIEW_SUBMITTED',
        'COMMENT_ADDED',
        'CHANGE_ORDER_SUBMITTED',
        'CHANGE_ORDER_DECIDED',
        'DESIGN_SUBMITTED',
        'DESIGN_DECIDED'
      ),
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    message: {
      type: DataTypes.TEXT,
    },
    referenceType: {
      type: DataTypes.ENUM('TASK', 'PROJECT'),
      allowNull: true,
      field: 'reference_type',
    },
    referenceId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'reference_id',
    },
    isRead: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_read',
    },
  },
  {
    sequelize,
    modelName: 'Notification',
    tableName: 'notifications',
    underscored: true,   // auto-map camelCase ↔ snake_case columns
    paranoid: false,     // không có deleted_at
    timestamps: true,
    updatedAt: false,    // không có updated_at column
  }
)

export default Notification
