-- Enable PostGIS extension
CREATE EXTENSION IF NOT EXISTS postgis;

-- Create property_sales table
CREATE TABLE property_sales (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    county text NOT NULL,
    parcel_id text,
    address text,
    city text,
    zip text,
    lat double precision,
    lng double precision,
    sale_date date,
    sale_price numeric,
    property_type text,
    sqft int,
    beds int,
    baths int,
    lot_size int,
    raw_json jsonb,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

-- Add geography column computed from lat/lng
ALTER TABLE property_sales 
ADD COLUMN geom geography(Point, 4326) 
GENERATED ALWAYS AS (
    CASE 
        WHEN lat IS NOT NULL AND lng IS NOT NULL 
        THEN ST_Point(lng, lat)::geography 
        ELSE NULL 
    END
) STORED;

-- Create GiST index for fast radius queries
CREATE INDEX idx_property_sales_geom ON property_sales USING GIST (geom);

-- Additional indexes for common queries
CREATE INDEX idx_property_sales_county ON property_sales (county);
CREATE INDEX idx_property_sales_sale_date ON property_sales (sale_date);
CREATE INDEX idx_property_sales_property_type ON property_sales (property_type);
CREATE INDEX idx_property_sales_price_sqft ON property_sales (sale_price, sqft) WHERE sale_price > 0 AND sqft > 0;

-- Create composite index for county + date range queries
CREATE INDEX idx_property_sales_county_date ON property_sales (county, sale_date);

-- Add constraints for data quality
ALTER TABLE property_sales ADD CONSTRAINT chk_sale_price_positive CHECK (sale_price IS NULL OR sale_price >= 1000);
ALTER TABLE property_sales ADD CONSTRAINT chk_sqft_positive CHECK (sqft IS NULL OR sqft > 0);
ALTER TABLE property_sales ADD CONSTRAINT chk_beds_reasonable CHECK (beds IS NULL OR (beds >= 0 AND beds <= 20));
ALTER TABLE property_sales ADD CONSTRAINT chk_baths_reasonable CHECK (baths IS NULL OR (baths >= 0 AND baths <= 20));
ALTER TABLE property_sales ADD CONSTRAINT chk_county_valid CHECK (county IN ('Denver', 'Jefferson'));

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_property_sales_updated_at 
    BEFORE UPDATE ON property_sales 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();