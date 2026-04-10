import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database.js'

class TaskReview extends Model {}

TaskReview.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    taskId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'task_id',
    },
    reviewerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'reviewer_id',
    },
    verdict: {
      type: DataTypes.ENUM('APPROVED', 'REJECTED'),
      allowNull: false,
    },
    qualityScore: {
      type: DataTypes.SMALLINT,
      allowNull: true,
      field: 'quality_score',
      validate: {
        min: 1,
        max: 5,
      },
    },
    evidenceScore: {
      type: DataTypes.SMALLINT,
      allowNull: true,
      field: 'evidence_score',
      validate: {
        min: 1,
        max: 5,
      },
    },
    comment: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'TaskReview',
    tableName: 'task_reviews',
    timestamps: true,
    updatedAt: false, // immutable
    paranoid: false,
  }
)

export default TaskReview
