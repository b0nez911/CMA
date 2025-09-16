# Supabase Setup Instructions for AI CMA MVP

## Prerequisites
- Supabase project created
- Database access via SQL Editor or psql

## Step 1: Enable PostGIS Extension
1. Go to Supabase Dashboard → Database → Extensions
2. Search for "postgis" and enable it
3. Or run in SQL Editor: `CREATE EXTENSION IF NOT EXISTS postgis;`

## Step 2: Run Migration
1. Copy the contents of `migrations/001_create_property_sales.sql`
2. Paste into Supabase SQL Editor
3. Execute the migration

## Step 3: Verify Setup
Run this query to verify the table and indexes were created:

```sql
-- Check table structure
\d property_sales;

-- Verify PostGIS is working
SELECT PostGIS_Version();

-- Check indexes
SELECT indexname, indexdef 
FROM pg_indexes 
WHERE tablename = 'property_sales';

-- Test geography column
SELECT id, address, ST_AsText(geom) as point
FROM property_sales 
LIMIT 1;
```

## Step 4: Test Radius Query
Insert a test record and verify radius queries work:

```sql
-- Insert test data
INSERT INTO property_sales (county, address, city, lat, lng, sale_date, sale_price, sqft)
VALUES ('Denver', '123 Test St', 'Denver', 39.7392, -104.9903, '2024-01-15', 500000, 1500);

-- Test radius query (1 mile from downtown Denver)
SELECT address, sale_price, 
       ST_Distance(geom, ST_Point(-104.9903, 39.7392)::geography) / 1609.34 as distance_miles
FROM property_sales 
WHERE ST_DWithin(geom, ST_Point(-104.9903, 39.7392)::geography, 1609.34);
```

## Notes
- Geography column is auto-computed from lat/lng
- Constraints ensure data quality (price >= $1000, reasonable bed/bath counts)
- Indexes optimized for common CMA queries
- County restricted to 'Denver' and 'Jefferson' only
- Updated_at timestamp auto-updates on record changes