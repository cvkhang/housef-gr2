import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database.js'

class Contract extends Model {}

Contract.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    projectId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'project_id',
    },
    code: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('DRAFT', 'SIGNED'),
      allowNull: false,
      defaultValue: 'DRAFT',
    },
    signedDate: {
      type: DataTypes.DATEONLY,
      field: 'signed_date',
    },
    signedAt: {
      type: DataTypes.DATE,
      field: 'signed_at',
    },
    signedBy: {
      type: DataTypes.INTEGER,
      field: 'signed_by',
    },
    originalValue: {
      type: DataTypes.DECIMAL(15, 0),
      field: 'original_value',
    },
    currentValue: {
      type: DataTypes.DECIMAL(15, 0),
      field: 'current_value',
    },
    notes: {
      type: DataTypes.TEXT,
    },
    createdBy: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'created_by',
    },
  },
  {
    sequelize,
    modelName: 'Contract',
    tableName: 'contracts',
    paranoid: true,
  }
)

export default Contract
