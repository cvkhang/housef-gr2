import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database.js'

class ChangeOrderItem extends Model {}

ChangeOrderItem.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    changeOrderId: { type: DataTypes.INTEGER, allowNull: false, field: 'change_order_id' },
    boqItemId: { type: DataTypes.INTEGER, field: 'boq_item_id' },
    groupName: { type: DataTypes.STRING(100), field: 'group_name' },
    name: { type: DataTypes.STRING(300), allowNull: false },
    unit: { type: DataTypes.STRING(20), allowNull: false },
    quantity: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
    unitPrice: { type: DataTypes.DECIMAL(15, 0), allowNull: false, field: 'unit_price' },
    // Cột sinh tự động trong PostgreSQL (quantity × unit_price): chỉ đọc.
    amount: { type: DataTypes.DECIMAL(15, 0) },
    sortOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'sort_order' },
  },
  {
    sequelize,
    modelName: 'ChangeOrderItem',
    tableName: 'change_order_items',
    paranoid: true,
  }
)

export default ChangeOrderItem
