import dotenv from 'dotenv';
dotenv.config();
export const env = {
    PORT: process.env.PORT ? Number(process.env.PORT) : 4000,
    MONGO_URL: process.env.MONGO_URL || 'mongodb://localhost:27017/draftdrop',
    JWT_SECRET: process.env.JWT_SECRET || 'dev-secret-change-me',
    CLIENT_ORIGIN: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    SENDGRID_API_KEY: process.env.SENDGRID_API_KEY || '',
    SENDGRID_FROM_EMAIL: process.env.SENDGRID_FROM_EMAIL || 'noreply@draftdrop.app',
};
