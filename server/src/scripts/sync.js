import '../config/env.js'
import { sequelize } from '../models/index.js'

async function syncDb() {
  try {
    await sequelize.sync({ alter: true })
    console.log('Sync altered successful')
    process.exit(0)
  } catch (error) {
    console.error(error)
    process.exit(1)
  }
}
syncDb()
