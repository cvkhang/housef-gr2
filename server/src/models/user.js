import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database.js'

class User extends Model {}

User.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    fullName: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: 'full_name',
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    avatarUrl: {
      type: DataTypes.TEXT,
      field: 'avatar_url',
    },
    position: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    role: {
      type: DataTypes.ENUM('ADMIN', 'MANAGER', 'STAFF', 'BOD', 'CUSTOMER'),
      allowNull: false,
    },
    department: {
      type: DataTypes.ENUM('DESIGN', 'TECHNICAL', 'CONSTRUCTION'),
      allowNull: true,
    },
    branch: {
      type: DataTypes.ENUM('NORTH', 'CENTRAL', 'SOUTH'),
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('ACTIVE', 'LOCKED'),
      allowNull: false,
      defaultValue: 'ACTIVE',
    },
    // Chỉ có với tài khoản khách hàng (role CUSTOMER).
    customerId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'customer_id',
    },
    mustChangePassword: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'must_change_password',
    },
  },
  {
    sequelize,
    modelName: 'User',
    tableName: 'users',
    paranoid: true, // soft delete
  }
)

export default User
