
import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database.js'

class PaymentMilestone extends Model {}

PaymentMilestone.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  contractId: { type: DataTypes.INTEGER, allowNull: false },
  title: { type: DataTypes.STRING(200), allowNull: false },
  position: { type: DataTypes.INTEGER, allowNull: false },
  percentage: { type: DataTypes.DECIMAL(5, 2), allowNull: false },
  dueType: { type: DataTypes.STRING(20), allowNull: false },
  dueDate: { type: DataTypes.DATEONLY },
  acceptanceId: { type: DataTypes.INTEGER },
  isSettlement: { type: DataTypes.BOOLEAN, defaultValue: false },
}, { sequelize, modelName: 'PaymentMilestone', tableName: 'payment_milestones', paranoid: true })

export default PaymentMilestone
