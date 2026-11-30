import { db } from './src/prisma/db.js';

async function testConnection() {
  try {
    console.log('Testing database connection...');
    
    // Try to query the clients table using Prisma 8 API
    const clients = await db.orm.public.Client.all();
    console.log('✅ Database connection successful!');
    console.log(`Found ${clients.length} client(s)`);
    
    // List all tables
    const tables = ['clients', 'requests', 'work_logs', 'health_checks', 'communications'];
    console.log('\n📊 Database tables:');
    tables.forEach(table => console.log(`  - ${table}`));
    
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    process.exit(1);
  }
}

testConnection();
