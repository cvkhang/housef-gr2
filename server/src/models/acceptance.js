
import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database.js'

class Acceptance extends Model {}

Acceptance.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  contractId: { type: DataTypes.INTEGER, allowNull: false },
  title: { type: DataTypes.STRING(200), allowNull: false },
  description: { type: DataTypes.TEXT, defaultValue: '' },
  status: { type: DataTypes.STRING(20), defaultValue: 'DRAFT' },
  tasks: { type: DataTypes.JSONB, allowNull: false },
  history: { type: DataTypes.JSONB, defaultValue: [] },
  round: { type: DataTypes.INTEGER, defaultValue: 0 },
  confirmedAt: { type: DataTypes.DATE },
  createdBy: { type: DataTypes.INTEGER, allowNull: false },
}, { sequelize, modelName: 'Acceptance', tableName: 'acceptances', paranoid: true })

export default Acceptance
