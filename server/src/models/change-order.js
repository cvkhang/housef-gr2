import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database.js'

class ChangeOrder extends Model {}

ChangeOrder.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    contractId: { type: DataTypes.INTEGER, allowNull: false, field: 'contract_id' },
    seq: { type: DataTypes.INTEGER, allowNull: false },
    code: { type: DataTypes.STRING(20), allowNull: false },
    title: { type: DataTypes.STRING(200), allowNull: false },
    reason: { type: DataTypes.TEXT },
    status: {
      type: DataTypes.ENUM('DRAFT', 'PENDING_CUSTOMER', 'APPROVED', 'REJECTED', 'CANCELLED'),
      allowNull: false,
      defaultValue: 'DRAFT',
    },
    totalAmount: { type: DataTypes.DECIMAL(15, 0), allowNull: false, defaultValue: 0, field: 'total_amount' },
    submittedAt: { type: DataTypes.DATE, field: 'submitted_at' },
    submittedBy: { type: DataTypes.INTEGER, field: 'submitted_by' },
    decidedAt: { type: DataTypes.DATE, field: 'decided_at' },
    decidedBy: { type: DataTypes.INTEGER, field: 'decided_by' },
    decisionVia: { type: DataTypes.ENUM('ON_BEHALF', 'CUSTOMER'), field: 'decision_via' },
    decisionNote: { type: DataTypes.TEXT, field: 'decision_note' },
    decisionEvidencePath: { type: DataTypes.TEXT, field: 'decision_evidence_path' },
    createdBy: { type: DataTypes.INTEGER, allowNull: false, field: 'created_by' },
  },
  {
    sequelize,
    modelName: 'ChangeOrder',
    tableName: 'change_orders',
    paranoid: true,
  }
)

export default ChangeOrder
