### Create RPC Function
```sql
-- Create get_property_comps function
CREATE OR REPLACE FUNCTION get_property_comps(
  target_lat FLOAT,
  target_lng FLOAT,
  radius_miles FLOAT DEFAULT 1.0,
  months_back INTEGER DEFAULT 6
)
RETURNS TABLE (
  id BIGINT,
  address TEXT,
  city TEXT,
  sale_price NUMERIC,
  sale_date DATE,
  square_footage INTEGER,
  bedrooms INTEGER,
  bathrooms NUMERIC,
  price_per_sqft NUMERIC,
  distance_miles NUMERIC
) 
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ps.id,
    ps.address,
    ps.city,
    ps.sale_price,
    ps.sale_date,
    ps.square_footage,
    ps.bedrooms,
    ps.bathrooms,
    CASE 
      WHEN ps.square_footage > 0 THEN ROUND(ps.sale_price / ps.square_footage, 2)
      ELSE NULL
    END as price_per_sqft,
    ROUND(
      ST_Distance(
        ps.geography,
        ST_GeogFromText('POINT(' || target_lng || ' ' || target_lat || ')')
      ) * 0.000621371, 4
    ) as distance_miles
  FROM property_sales ps
  WHERE 
    ps.sale_date >= (NOW() - INTERVAL '1 month' * months_back)
    AND ST_DWithin(
      ps.geography,
      ST_GeogFromText('POINT(' || target_lng || ' ' || target_lat || ')'),
      radius_miles * 1609.34
    )
    AND ps.sale_price IS NOT NULL
    AND ps.square_footage IS NOT NULL
    AND ps.square_footage > 0
  ORDER BY distance_miles
  LIMIT 20;
END;
$$;
```