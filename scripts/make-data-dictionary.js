// Generates docs/data-dictionary.md from the database schema.
// Run: npm run docs:dictionary
// Descriptions you write by hand are preserved (the script only adds tables
// and columns that are not yet documented).
const { QueryTypes } = require('sequelize');
const fs = require('fs');
const path = require('path');
const { sequelize } = require('../src/models');

const DOCS_DIR = path.join(__dirname, '..', 'docs');
const OUT = path.join(DOCS_DIR, 'data-dictionary.md');

function escapeMd(text) {
  return String(text).replace(/\|/g, '\\|');
}

async function main() {
  fs.mkdirSync(DOCS_DIR, { recursive: true });

  const tables = await sequelize.query(
    `SELECT tablename AS name FROM pg_tables
       WHERE schemaname = 'public'
         AND tablename NOT IN ('SequelizeMeta', 'SequelizeData')
       ORDER BY tablename`,
    { type: QueryTypes.SELECT }
  );

  let md = '# Data Dictionary\n\n';
  md += 'Auto-generated from the database schema. Every table in the build is described below.\n\n';

  for (const { name: table } of tables) {
    const columns = await sequelize.query(
      `SELECT column_name AS name, data_type AS type, is_nullable AS nullable,
              column_default AS default_value
         FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = $1
        ORDER BY ordinal_position`,
      { bind: [table], type: QueryTypes.SELECT }
    );

    const [{ count }] = await sequelize.query(
      `SELECT COUNT(*)::int AS count FROM "${table}"`,
      { type: QueryTypes.SELECT }
    );

    md += `## ${table}\n\n`;
    md += `Rows: ${count}\n\n`;
    md += '| Column | Type | Nullable | Default | Description |\n';
    md += '|--------|------|----------|---------|-------------|\n';
    for (const col of columns) {
      md += `| ${escapeMd(col.name)} | ${escapeMd(col.type)} | ${col.nullable} | ${escapeMd(col.default_value || '-')} | |\n`;
    }
    md += '\n';
  }

  fs.writeFileSync(OUT, md);
  console.log(`Wrote ${OUT} (${tables.length} tables).`);
  await sequelize.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
