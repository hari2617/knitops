
import { prisma } from "./config/db.js";

async function testConnection() {
    try {
        await prisma.$queryRaw`SELECT 1`;
        console.log("PostgreSQL connected successfully!");
    } catch (error) {
        console.error("Database connection failed:", error);
    } finally {
        await prisma.$disconnect();
    }
}

testConnection();
