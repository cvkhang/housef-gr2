import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database.js'

class BoqItem extends Model {}

BoqItem.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    contractId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'contract_id',
    },
    groupName: {
      type: DataTypes.STRING(100),
      field: 'group_name',
    },
    name: {
      type: DataTypes.STRING(300),
      allowNull: false,
    },
    unit: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },
    quantity: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },
    unitPrice: {
      type: DataTypes.DECIMAL(15, 0),
      allowNull: false,
      field: 'unit_price',
    },
    // Cột sinh tự động trong PostgreSQL (quantity × unit_price): chỉ đọc, không bao giờ ghi.
    amount: {
      type: DataTypes.DECIMAL(15, 0),
    },
    sortOrder: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'sort_order',
    },
    notes: {
      type: DataTypes.TEXT,
    },
    // NULL: dự toán gốc lúc ký; có giá trị: dòng thêm từ phiếu phát sinh đã duyệt.
    changeOrderId: {
      type: DataTypes.INTEGER,
      field: 'change_order_id',
    },
  },
  {
    sequelize,
    modelName: 'BoqItem',
    tableName: 'boq_items',
    paranoid: true,
  }
)

export default BoqItem
