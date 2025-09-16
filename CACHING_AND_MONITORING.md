# Caching Strategy & Monitoring

## Caching Strategy

### 1. Supabase RLS + PostgREST Caching
```sql
-- Enable RLS on property_sales table
ALTER TABLE property_sales ENABLE ROW LEVEL SECURITY;

-- Create policy for public read access
CREATE POLICY "Public read access" ON property_sales
FOR SELECT USING (true);

-- Add cache headers to get_comps function
CREATE OR REPLACE FUNCTION get_property_comps(...)
RETURNS TABLE (...) 
LANGUAGE plpgsql
STABLE -- Mark as stable for caching
AS $$
-- function body
$$;
```

### 2. Client-Side Caching
```typescript
// Add React Query for client caching
// In your Next.js app
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
    },
  },
})

// Use in components
const { data, isLoading } = useQuery({
  queryKey: ['comps', lat, lng, radius],
  queryFn: () => fetchComps(lat, lng, radius),
  staleTime: 5 * 60 * 1000,
})
```

### 3. Edge Function Response Caching
```typescript
// Add cache headers to Edge Functions
return new Response(JSON.stringify(result), {
  headers: {
    'Content-Type': 'application/json',
    'Cache-Control': 'public, max-age=300', // 5 minutes
    'CDN-Cache-Control': 'public, max-age=3600', // 1 hour on CDN
  },
})
```

## Monitoring & Alerts

### 1. Supabase Monitoring
- **Database Performance**: Monitor query execution times
- **API Usage**: Track Edge Function invocations
- **Storage**: Monitor database size growth
- **Errors**: Set up error rate alerts

### 2. Application Monitoring
```typescript
// Add error tracking (Sentry example)
import * as Sentry from "@sentry/nextjs"

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV,
})

// Track CMA generation events
Sentry.addBreadcrumb({
  message: 'CMA generated',
  level: 'info',
  data: { address, radius, compsCount }
})
```

### 3. Performance Monitoring
```sql
-- Monitor slow queries
SELECT query, mean_exec_time, calls
FROM pg_stat_statements
WHERE mean_exec_time > 1000 -- queries > 1 second
ORDER BY mean_exec_time DESC;

-- Monitor database connections
SELECT count(*) as active_connections
FROM pg_stat_activity
WHERE state = 'active';
```

### 4. Alerts Setup
- **High error rate**: > 5% in 5 minutes
- **Slow response time**: > 2 seconds average
- **Database CPU**: > 80% for 5 minutes
- **Failed cron jobs**: Any failure
- **Low data freshness**: No updates in 25 hours