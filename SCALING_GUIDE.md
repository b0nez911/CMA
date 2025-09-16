# Future Scaling Guide

## Adding New County ETL

### 1. Create New Edge Function
```bash
# Create new function directory
mkdir supabase/functions/ingest-[county-name]-sales
```

### 2. Function Template
```typescript
// supabase/functions/ingest-[county-name]-sales/index.ts
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req) => {
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // 1. Fetch data from county API
    const response = await fetch('county-api-endpoint')
    const data = await response.json()

    // 2. Transform data to match schema
    const transformedData = data.map(record => ({
      address: record.address,
      city: record.city,
      state: 'CO', // or appropriate state
      zip_code: record.zip,
      sale_price: parseFloat(record.price),
      sale_date: record.date,
      square_footage: parseInt(record.sqft),
      // ... other fields
      latitude: parseFloat(record.lat),
      longitude: parseFloat(record.lng)
    }))

    // 3. Upsert to database
    const { error } = await supabase
      .from('property_sales')
      .upsert(transformedData, { onConflict: 'address,sale_date' })

    return new Response(JSON.stringify({ 
      success: true, 
      processed: transformedData.length 
    }))
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500
    })
  }
})
```

### 3. Deploy Function
```bash
supabase functions deploy ingest-[county-name]-sales
```

### 4. Add Cron Job
```sql
SELECT cron.schedule(
  'ingest-[county-name]-sales',
  '0 4 * * *', -- 4 AM daily
  $$
  SELECT net.http_post(
    url := 'https://your-project.supabase.co/functions/v1/ingest-[county-name]-sales',
    headers := '{"Authorization": "Bearer ' || current_setting('app.service_role_key') || '"}'::jsonb
  );
  $$
);
```