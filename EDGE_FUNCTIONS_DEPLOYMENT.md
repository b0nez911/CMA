# Edge Functions Deployment Guide

## Deploy Edge Functions to Supabase

### Link Project
```bash
supabase link --project-ref your-project-ref
```

### Deploy get-comps Function
```bash
supabase functions deploy get-comps
```

### Deploy Ingestion Functions
```bash
supabase functions deploy ingest-denver-sales
supabase functions deploy ingest-jeffco-sales
```

### Set Environment Variables for Edge Functions
```bash
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

## 4. Configure Nightly Cron Jobs

### Enable pg_cron Extension
```sql
-- Run in Supabase SQL Editor
CREATE EXTENSION IF NOT EXISTS pg_cron;
```

### Schedule Denver Data Ingestion
```sql
-- Schedule Denver sales ingestion at 2 AM daily
SELECT cron.schedule(
  'ingest-denver-sales',
  '0 2 * * *',
  $$
  SELECT net.http_post(
    url := 'https://your-project.supabase.co/functions/v1/ingest-denver-sales',
    headers := '{"Authorization": "Bearer ' || current_setting('app.service_role_key') || '"}'::jsonb
  );
  $$
);
```

### Schedule Jefferson County Data Ingestion
```sql
-- Schedule Jefferson County sales ingestion at 3 AM daily
SELECT cron.schedule(
  'ingest-jeffco-sales',
  '0 3 * * *',
  $$
  SELECT net.http_post(
    url := 'https://your-project.supabase.co/functions/v1/ingest-jeffco-sales',
    headers := '{"Authorization": "Bearer ' || current_setting('app.service_role_key') || '"}'::jsonb
  );
  $$
);
```