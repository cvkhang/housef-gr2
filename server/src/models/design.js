import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database.js'

class Design extends Model {}

Design.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    projectId: { type: DataTypes.INTEGER, allowNull: false, field: 'project_id' },
    title: { type: DataTypes.STRING(200), allowNull: false },
    description: { type: DataTypes.TEXT },
    createdBy: { type: DataTypes.INTEGER, allowNull: false, field: 'created_by' },
  },
  {
    sequelize,
    modelName: 'Design',
    tableName: 'designs',
    paranoid: true,
  }
)

export default Design
