# Supabase Cron Job Setup for Denver Sales Ingestion

## 1. Environment Variables Setup

The MAPBOX_TOKEN is already configured in your Supabase project secrets and available to edge functions.

To verify or update:
1. Go to Supabase Dashboard → Project Settings → Edge Functions
2. Confirm MAPBOX_TOKEN is listed in the secrets section
3. If needed, add/update with: `supabase secrets set MAPBOX_TOKEN=your_mapbox_token_here`

## 2. Schedule Nightly Cron Job

### Option A: Using Supabase Dashboard (Recommended)
1. Go to Supabase Dashboard → Database → Extensions
2. Enable the `pg_cron` extension if not already enabled
3. Go to SQL Editor and run:

```sql
-- Schedule the Denver sales ingestion to run nightly at 2 AM UTC
SELECT cron.schedule(
  'denver-sales-ingestion',
  '0 2 * * *',
  $$
  SELECT net.http_post(
    url := 'https://yylksddshtvaqzgpwleu.supabase.co/functions/v1/ingest-denver-sales',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer ' || current_setting('app.settings.service_role_key') || '"}'::jsonb,
    body := '{}'::jsonb
  );
  $$
);
```

### Option B: Using Supabase CLI
```bash
# Enable pg_cron extension
supabase db push

# Add the cron job via SQL
supabase db reset --linked
```

## 3. Manual Testing

Test the function manually first:

```bash
# Test the edge function
curl -X POST https://yylksddshtvaqzgpwleu.supabase.co/functions/v1/ingest-denver-sales \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{}'
```

## 4. Monitoring

### Check Cron Job Status
```sql
-- View scheduled jobs
SELECT * FROM cron.job;

-- View job run history
SELECT * FROM cron.job_run_details ORDER BY start_time DESC LIMIT 10;
```

### Monitor Function Logs
1. Go to Supabase Dashboard → Edge Functions → ingest-denver-sales
2. Check the "Logs" tab for execution details
3. Monitor for errors or performance issues

## 5. Data Validation

After the first run, verify data ingestion:

```sql
-- Check total records ingested
SELECT COUNT(*) FROM property_sales WHERE county = 'Denver';

-- Check recent ingestions
SELECT 
  COUNT(*) as total_records,
  MIN(sale_date) as earliest_sale,
  MAX(sale_date) as latest_sale,
  AVG(sale_price) as avg_price
FROM property_sales 
WHERE county = 'Denver' 
AND created_at > NOW() - INTERVAL '1 day';

-- Check geocoding success rate
SELECT 
  COUNT(*) as total,
  COUNT(*) FILTER (WHERE lat IS NOT NULL AND lng IS NOT NULL) as geocoded,
  ROUND(
    (COUNT(*) FILTER (WHERE lat IS NOT NULL AND lng IS NOT NULL)::float / COUNT(*)) * 100, 
    2
  ) as geocoding_success_rate
FROM property_sales 
WHERE county = 'Denver';
```

## 6. Troubleshooting

### Common Issues:
- **Rate Limiting**: The function includes delays between batches
- **Geocoding Failures**: Check MAPBOX_TOKEN validity and quota
- **CSV Format Changes**: Monitor Denver Open Data for schema updates
- **Memory Limits**: Function processes in batches of 50 records

### Performance Optimization:
- Adjust batch size if needed (currently 50)
- Monitor execution time (should complete within 15-minute limit)
- Consider splitting into smaller chunks if dataset grows significantly

## 7. Future Enhancements

- Add error notification system
- Implement incremental updates (only new records)
- Add data quality metrics and reporting
- Create dashboard for monitoring ingestion status