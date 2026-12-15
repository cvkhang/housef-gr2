import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/database.js'

class DesignVersion extends Model {}

DesignVersion.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    designId: { type: DataTypes.INTEGER, allowNull: false, field: 'design_id' },
    versionNo: { type: DataTypes.INTEGER, allowNull: false, field: 'version_no' },
    filePath: { type: DataTypes.TEXT, allowNull: false, field: 'file_path' },
    fileName: { type: DataTypes.STRING(255), allowNull: false, field: 'file_name' },
    fileType: { type: DataTypes.STRING(100), allowNull: false, field: 'file_type' },
    fileSize: { type: DataTypes.INTEGER, allowNull: false, field: 'file_size' },
    note: { type: DataTypes.TEXT },
    status: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'PENDING_CUSTOMER',
    },
    uploadedBy: { type: DataTypes.INTEGER, allowNull: false, field: 'uploaded_by' },
    decidedAt: { type: DataTypes.DATE, field: 'decided_at' },
    decidedBy: { type: DataTypes.INTEGER, field: 'decided_by' },
    decisionVia: { type: DataTypes.STRING(20), field: 'decision_via' },
    decisionNote: { type: DataTypes.TEXT, field: 'decision_note' },
    decisionEvidencePath: { type: DataTypes.TEXT, field: 'decision_evidence_path' },
  },
  {
    sequelize,
    modelName: 'DesignVersion',
    tableName: 'design_versions',
    paranoid: true,
  }
)

export default DesignVersion
