# Jefferson County Sales Data Ingestion - Cron Setup

## Overview
The `ingest-jeffco-sales` Edge Function fetches Jefferson County property sales data from their Socrata API, geocodes addresses using Mapbox, and upserts the data into the `property_sales` table.

## Prerequisites
1. ✅ MAPBOX_TOKEN secret is already configured in Supabase
2. ✅ PostGIS database schema is set up
3. ✅ Edge function is deployed

## Setting Up Nightly Cron Job

### 1. Enable pg_cron Extension
```sql
-- Run this in Supabase SQL Editor
SELECT cron.schedule(
  'ingest-jeffco-sales-nightly',
  '0 3 * * *', -- 3 AM UTC daily (9 PM MST/10 PM MDT)
  $$
  SELECT
    net.http_post(
      url:='https://yylksddshtvaqzgpwleu.supabase.co/functions/v1/ingest-jeffco-sales',
      headers:='{"Content-Type": "application/json", "Authorization": "Bearer ' || current_setting('app.settings.service_role_key') || '"}'::jsonb,
      body:='{}'::jsonb
    ) as request_id;
  $$
);
```

### 2. Verify Cron Job Setup
```sql
-- Check scheduled jobs
SELECT * FROM cron.job WHERE jobname = 'ingest-jeffco-sales-nightly';

-- Check job execution history
SELECT * FROM cron.job_run_details 
WHERE jobid = (SELECT jobid FROM cron.job WHERE jobname = 'ingest-jeffco-sales-nightly')
ORDER BY start_time DESC 
LIMIT 10;
```

### 3. Manual Testing
Test the function manually before scheduling:
```bash
# Using curl
curl -X POST https://yylksddshtvaqzgpwleu.supabase.co/functions/v1/ingest-jeffco-sales \
  -H "Authorization: Bearer YOUR_SERVICE_ROLE_KEY" \
  -H "Content-Type: application/json"
```

Or test via Supabase Dashboard:
1. Go to Edge Functions
2. Find `ingest-jeffco-sales`
3. Click "Invoke Function"
4. Send empty JSON: `{}`

## Data Source Details

**API Endpoint**: https://data.jeffco.us/resource/property-sales.json
- Uses Socrata Open Data API
- Fetches 5000 most recent records ordered by sale date
- No API key required for public data

**Column Mapping**:
- PARCELNUM → parcel_id
- SITEADDRESS → address  
- CITY → city
- ZIPCODE → zip
- SALEDATE → sale_date
- SALEPRICE → sale_price
- SALETYPE → (filter for 'Arms Length' only)
- PROPERTYTYPE → property_type
- SQFT → sqft
- BEDROOMS → beds
- BATHROOMS → baths
- LOTSIZE → lot_size

**Data Quality Filters**:
- Skip records with SALEPRICE < $1,000
- Skip non-arm's-length transactions (SALETYPE != 'Arms Length')
- Skip records missing required fields (parcel_id, address, sale_date, sale_price)
- Skip records that fail geocoding

## Monitoring & Troubleshooting

### Check Recent Ingestion Results
```sql
-- Count Jefferson County records by date
SELECT 
  DATE(created_at) as ingestion_date,
  COUNT(*) as records_added
FROM property_sales 
WHERE county = 'Jefferson'
  AND created_at >= NOW() - INTERVAL '7 days'
GROUP BY DATE(created_at)
ORDER BY ingestion_date DESC;

-- Latest Jefferson County sales
SELECT address, city, sale_date, sale_price, created_at
FROM property_sales 
WHERE county = 'Jefferson'
ORDER BY created_at DESC 
LIMIT 10;
```

### Check Function Logs
1. Go to Supabase Dashboard → Edge Functions
2. Click on `ingest-jeffco-sales`
3. View "Logs" tab for execution details

### Common Issues & Solutions

**Issue**: No records being inserted
- Check if Jefferson County API is accessible
- Verify MAPBOX_TOKEN is set correctly
- Check function logs for geocoding errors

**Issue**: Geocoding failures
- Mapbox has rate limits (600 requests/minute)
- Function includes 100ms delays between batches
- Failed geocoding will be logged but won't stop processing

**Issue**: Duplicate records
- Function uses upsert on (parcel_id, sale_date)
- Duplicates are handled automatically

### Performance Optimization

The function processes data in batches:
- Geocoding: 10 addresses per batch with 100ms delay
- Database upserts: 100 records per batch
- Typical runtime: 2-5 minutes for 1000-5000 records

### Disable Cron Job (if needed)
```sql
-- Disable the scheduled job
SELECT cron.unschedule('ingest-jeffco-sales-nightly');
```

## Next Steps
1. Monitor the first few nightly runs
2. Adjust timing if needed (currently 3 AM UTC)
3. Set up alerting for failed runs
4. Consider adding data quality monitoring queries