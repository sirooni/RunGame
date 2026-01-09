import { glob } from 'glob';
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

async function main() {
  console.log('📝 Generating Drizzle migration...');

  try {
    execSync('npx drizzle-kit generate', { stdio: 'inherit' });
  } catch (error) {
    console.error('❌ Failed to generate migration');
    process.exit(1);
  }

  // Find the latest migration file
  const migrationFiles = await glob('migrations/*.sql', {
    absolute: true,
  });

  if (migrationFiles.length === 0) {
    console.log('✨ No migrations found. Schema may be in sync.');
    return;
  }

  // Sort by modification time to get the most recent
  migrationFiles.sort((a, b) => {
    return fs.statSync(b).mtime - fs.statSync(a).mtime;
  });

  const latestMigration = migrationFiles[0];

  // Rename to timestamp-based name if it's not already
  const timestamp = new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0, 14);
  const newName = `migrations/${timestamp}_migration.sql`;

  if (latestMigration !== path.resolve(newName)) {
    fs.renameSync(latestMigration, newName);
    console.log(`📝 Renamed migration to: ${timestamp}_migration.sql`);
  }

  const relativePath = path.relative(process.cwd(), newName);

  console.log(`✅ Found migration: ${relativePath}`);
  console.log('🚀 Applying to local D1 database...');

  try {
    execSync(`npx wrangler d1 execute run-game-db --local --file ${relativePath}`, { stdio: 'inherit' });
    console.log('✅ Migration executed successfully!');
  } catch (error) {
    console.error('❌ Failed to execute migration');
    process.exit(1);
  }
}

main().catch(console.error);
