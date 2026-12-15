
import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database.js'

class Payment extends Model {}

Payment.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  milestoneId: { type: DataTypes.INTEGER, allowNull: false },
  requestId: { type: DataTypes.UUID, allowNull: false },
  amount: { type: DataTypes.DECIMAL(15, 0), allowNull: false },
  receivedOn: { type: DataTypes.DATEONLY, allowNull: false },
  note: { type: DataTypes.TEXT, defaultValue: '' },
  receivedBy: { type: DataTypes.INTEGER, allowNull: false },
}, { sequelize, modelName: 'Payment', tableName: 'payments', paranoid: true })

export default Payment
