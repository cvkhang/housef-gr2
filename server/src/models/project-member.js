import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database.js'

class ProjectMember extends Model {}

ProjectMember.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    projectId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'project_id',
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'user_id',
    },
    roleInProject: {
      type: DataTypes.ENUM('LEAD', 'DEPUTY', 'SUPERVISOR', 'DESIGNER', 'WORKER'),
      allowNull: false,
      defaultValue: 'WORKER',
      field: 'role_in_project',
    },
    joinedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'joined_at',
    },
  },
  {
    sequelize,
    modelName: 'ProjectMember',
    tableName: 'project_members',
    paranoid: true,
  }
)

export default ProjectMember
