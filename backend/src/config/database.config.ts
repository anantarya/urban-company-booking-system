import { DataSource, DataSourceOptions } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const configService = new ConfigService();

export const databaseConfig: DataSourceOptions = {
  type: 'mysql',
  host: configService.get('DB_HOST') || 'mainline.proxy.rlwy.net',
  port: parseInt(configService.get('DB_PORT')) || 22119,
  username: configService.get('DB_USERNAME') || 'root',
  password: configService.get('DB_PASSWORD') || 'wvtpwHvGXbJmhNAaWNtpyTVnhQiyFYkK',
  database: configService.get('DB_NAME') || 'railway',
  entities: [__dirname + '/../entities/*.entity{.ts,.js}'],
  migrations: [__dirname + '/../migrations/*{.ts,.js}'],
  synchronize: configService.get('NODE_ENV') === 'development',
  logging: configService.get('NODE_ENV') === 'development',
  ssl: configService.get('NODE_ENV') === 'production' ? { rejectUnauthorized: false } : false,
  extra: {
    connectionLimit: 10,
  },
};

// Create DataSource for migrations
const dataSource = new DataSource(databaseConfig);
export default dataSource;
