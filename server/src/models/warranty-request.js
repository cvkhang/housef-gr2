
import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database.js'

class WarrantyRequest extends Model {}

WarrantyRequest.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  projectId: { type: DataTypes.INTEGER, allowNull: false },
  requestedBy: { type: DataTypes.INTEGER, allowNull: false },
  title: { type: DataTypes.STRING(200), allowNull: false },
  location: { type: DataTypes.STRING(200), allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  filePath: { type: DataTypes.TEXT, allowNull: false },
  rejectedAt: { type: DataTypes.DATE },
}, { sequelize, modelName: 'WarrantyRequest', tableName: 'warranty_requests', paranoid: true })

export default WarrantyRequest
