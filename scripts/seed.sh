#!/usr/bin/env bash
set -e

cd "$(dirname "$0")/.."

# Find the void dev D1 database file
DB_DIR=".void/v3/d1/miniflare-D1DatabaseObject"
DB_FILE=$(find "$DB_DIR" -name "*.sqlite" ! -name "metadata.sqlite" -print -quit 2>/dev/null)

if [ -z "$DB_FILE" ]; then
  echo "❌ No D1 database found in $DB_DIR"
  echo "💡 Run 'vp dev' first to initialize the database, then re-run seed."
  exit 1
fi

echo "🌙 Seeding into: $DB_FILE"

# Run migrations (ignore errors if tables already exist)
echo "📦 Running migrations..."
for migration in db/migrations/*.sql; do
  if [ -f "$migration" ]; then
    sqlite3 "$DB_FILE" < "$migration" 2>/dev/null || true
  fi
done

# Clear existing seed data to avoid duplicates
sqlite3 "$DB_FILE" "DELETE FROM posts WHERE category_id IN (SELECT id FROM categories WHERE slug IN ('transfigurations', 'potions', 'charms', 'dark-arts'));"
sqlite3 "$DB_FILE" "DELETE FROM categories WHERE slug IN ('transfigurations', 'potions', 'charms', 'dark-arts');"

# Run seed SQL
echo "📝 Inserting seed data..."
sqlite3 "$DB_FILE" < db/seed.sql

# Show summary
echo ""
echo "✅ Seed complete. Summary:"
sqlite3 -header -column "$DB_FILE" "SELECT c.name as category, COUNT(p.id) as posts FROM categories c LEFT JOIN posts p ON c.id = p.category_id GROUP BY c.name ORDER BY c.name;"
