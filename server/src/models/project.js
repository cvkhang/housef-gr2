import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database.js'

class Project extends Model {}

Project.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
    },

    // Chi nhánh quản lý
    branch: {
      type: DataTypes.ENUM('NORTH', 'CENTRAL', 'SOUTH'),
      allowNull: false,
    },

    // Khách hàng (bên ký hợp đồng)
    customerId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'customer_id',
    },

    // Thông tin Thi công
    address: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    projectType: {
      type: DataTypes.ENUM('RESIDENTIAL', 'COMMERCIAL', 'OFFICE', 'OTHER'),
      allowNull: false,
      defaultValue: 'OTHER',
      field: 'project_type',
    },

    // Tài chính
    budget: {
      type: DataTypes.DECIMAL(15, 0),
      allowNull: true,
    },
    actualCost: {
      type: DataTypes.DECIMAL(15, 0),
      allowNull: true,
      defaultValue: 0,
      field: 'actual_cost',
    },

    // Ghi chú
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    // Thời gian & Trạng thái
    startDate: {
      type: DataTypes.DATEONLY,
      field: 'start_date',
    },
    endDate: {
      type: DataTypes.DATEONLY,
      field: 'end_date',
    },
    status: {
      type: DataTypes.ENUM('PLANNING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'),
      allowNull: false,
      defaultValue: 'PLANNING',
    },
  },
  {
    sequelize,
    modelName: 'Project',
    tableName: 'projects',
    paranoid: true,
  }
)

export default Project
