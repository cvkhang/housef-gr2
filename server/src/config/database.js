import { Sequelize } from 'sequelize'

// Supabase bắt buộc SSL. CSDL Postgres cục bộ (test, CI) thì không có SSL: đặt DB_SSL=false.
const useSsl = process.env.DB_SSL !== 'false'

const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  dialectOptions: useSsl
    ? {
        ssl: {
          require: true,
          rejectUnauthorized: false,
        },
      }
    : {},
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  define: {
    underscored: true,
    timestamps: true,
    paranoid: true,
  },
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
})

export { sequelize, Sequelize }
