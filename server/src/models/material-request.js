
import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database.js'

class MaterialRequest extends Model {}

MaterialRequest.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  projectId: { type: DataTypes.INTEGER, allowNull: false },
  boqItemId: { type: DataTypes.INTEGER, allowNull: false },
  requestedBy: { type: DataTypes.INTEGER, allowNull: false },
  name: { type: DataTypes.STRING(200), allowNull: false },
  specification: { type: DataTypes.STRING(300), defaultValue: '' },
  quantity: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
  unit: { type: DataTypes.STRING(20), allowNull: false },
  neededOn: { type: DataTypes.DATEONLY, allowNull: false },
  note: { type: DataTypes.TEXT, defaultValue: '' },
  filePath: { type: DataTypes.TEXT },
  status: { type: DataTypes.STRING(20), defaultValue: 'PENDING' },
  amount: { type: DataTypes.DECIMAL(15, 0) },
  revision: { type: DataTypes.INTEGER, defaultValue: 0 },
}, { sequelize, modelName: 'MaterialRequest', tableName: 'material_requests', paranoid: true })

export default MaterialRequest
