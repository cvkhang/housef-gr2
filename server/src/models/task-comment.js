import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database.js'

class TaskComment extends Model {}

TaskComment.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    taskId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'task_id',
    },
    authorId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'author_id',
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: 'TaskComment',
    tableName: 'task_comments',
    paranoid: true,
  }
)

export default TaskComment
