import { glob } from 'glob';
import { execSync } from 'child_process';
import path from 'path';

async function main() {
  console.log('🔍 Searching for migration files...');

  // Find all .sql files in migrations directory
  const migrationFiles = await glob('migrations/*.sql', {
    absolute: true,
  });

  if (migrationFiles.length === 0) {
    console.error('❌ No migration files found in migrations/ directory.');
    console.log('💡 Run "npm run migrate:dev" to generate a migration first.');
    process.exit(1);
  }

  // Sort by filename (timestamp) descending
  migrationFiles.sort().reverse();
  const latestMigration = migrationFiles[0];
  const relativePath = path.relative(process.cwd(), latestMigration);

  console.log(`✅ Found latest migration: ${relativePath}`);
  console.log('🚀 Applying to REMOTE (Production) D1 database...');
  console.log('⚠️  This will execute against your live database.');

  try {
    const cmd = `npx wrangler d1 execute run-game-db --remote --file ${relativePath}`;
    console.log(`Running: ${cmd}`);
    execSync(cmd, { stdio: 'inherit' });
    console.log('✅ Production migration executed successfully!');
  } catch (error) {
    console.error('❌ Failed to execute production migration');
    process.exit(1);
  }
}

main().catch(console.error);
