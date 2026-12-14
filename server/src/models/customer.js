import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database.js'

class Customer extends Model {}

Customer.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    // CCCD hoặc mã số thuế: chỉ người quản lý khách hàng được xem (xem customer.service.js).
    idNumber: {
      type: DataTypes.STRING(20),
      allowNull: true,
      field: 'id_number',
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'Customer',
    tableName: 'customers',
    paranoid: true,
  }
)

export default Customer
