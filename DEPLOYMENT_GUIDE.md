# AI CMA MVP Deployment Guide

## Prerequisites
- Supabase account
- Vercel account
- Mapbox account
- Node.js 18+ installed
- Supabase CLI installed

## 1. Supabase Project Setup

### Create New Project
1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Choose organization and enter project details
4. Wait for project to initialize (~2 minutes)

### Enable PostGIS Extension
```sql
-- Run in Supabase SQL Editor
CREATE EXTENSION IF NOT EXISTS postgis;
```

### Create Database Schema
```sql
-- Create property_sales table
CREATE TABLE property_sales (
  id BIGSERIAL PRIMARY KEY,
  address TEXT NOT NULL,
  city TEXT,
  state TEXT,
  zip_code TEXT,
  sale_price NUMERIC(12,2),
  sale_date DATE,
  square_footage INTEGER,
  bedrooms INTEGER,
  bathrooms NUMERIC(3,1),
  lot_size NUMERIC(10,2),
  year_built INTEGER,
  property_type TEXT,
  latitude NUMERIC(10,7),
  longitude NUMERIC(11,7),
  geography GEOGRAPHY(POINT, 4326),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create spatial index for performance
CREATE INDEX idx_property_sales_geography 
ON property_sales USING GIST (geography);

-- Create indexes for common queries
CREATE INDEX idx_property_sales_sale_date ON property_sales (sale_date);
CREATE INDEX idx_property_sales_city ON property_sales (city);
CREATE INDEX idx_property_sales_zip ON property_sales (zip_code);
```