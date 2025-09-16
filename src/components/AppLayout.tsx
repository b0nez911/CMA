import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import AddressInput from '@/components/AddressInput';
import RadiusSlider from '@/components/RadiusSlider';
import CompsTable from '@/components/CompsTable';
import PropertyMap from '@/components/PropertyMap';
import { getComps, CompResult } from '@/lib/supabase';

const AppLayout: React.FC = () => {
  const [selectedAddress, setSelectedAddress] = useState('');
  const [selectedLat, setSelectedLat] = useState<number | null>(null);
  const [selectedLng, setSelectedLng] = useState<number | null>(null);
  const [radius, setRadius] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<CompResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAddressSelect = (address: string, lat: number, lng: number) => {
    setSelectedAddress(address);
    setSelectedLat(lat);
    setSelectedLng(lng);
    setError(null);
  };

  const handleGenerateCMA = async () => {
    if (!selectedLat || !selectedLng) {
      setError('Please select a valid address first');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const data = await getComps(selectedLat, selectedLng, radius, 6);
      setResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate CMA');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-blue-600">AI CMA</h1>
              <span className="ml-2 text-sm text-gray-500">Professional Market Analysis</span>
            </div>
            <nav className="hidden md:flex space-x-8">
              <a href="#" className="text-gray-700 hover:text-blue-600 px-3 py-2 text-sm font-medium">Dashboard</a>
              <a href="#" className="text-gray-700 hover:text-blue-600 px-3 py-2 text-sm font-medium">Reports</a>
              <a href="#" className="text-gray-700 hover:text-blue-600 px-3 py-2 text-sm font-medium">Settings</a>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold mb-6">
                Generate Professional CMAs in Seconds
              </h2>
              <p className="text-xl text-blue-100 mb-8">
                Powered by Jefferson County real estate data with automated comparable sales analysis and market insights for real estate professionals.
              </p>
              <div className="flex space-x-4">
                <div className="bg-white/10 rounded-lg p-4">
                  <div className="text-2xl font-bold">10K+</div>
                  <div className="text-sm text-blue-100">Properties Analyzed</div>
                </div>
                <div className="bg-white/10 rounded-lg p-4">
                  <div className="text-2xl font-bold">95%</div>
                  <div className="text-sm text-blue-100">Accuracy Rate</div>
                </div>
              </div>
            </div>
            <div className="lg:text-right">
              <img 
                src="https://d64gsuwffb70l.cloudfront.net/68c977a9c1956179e676a625_1758040023473_24137818.webp"
                alt="Professional Real Estate Office"
                className="rounded-lg shadow-2xl"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* CMA Generator */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-2xl">Generate Comparative Market Analysis</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Property Address
                </label>
                <AddressInput
                  onAddressSelect={handleAddressSelect}
                  placeholder="Enter property address (e.g., 123 Main St, Denver, CO)"
                />
                {selectedAddress && (
                  <p className="text-sm text-green-600 mt-2">
                    ✓ Selected: {selectedAddress}
                  </p>
                )}
              </div>
              
              <div>
                <RadiusSlider
                  value={radius}
                  onChange={setRadius}
                  min={0.25}
                  max={2}
                  step={0.25}
                />
              </div>
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="flex justify-center">
              <Button
                onClick={handleGenerateCMA}
                disabled={!selectedAddress || isLoading}
                size="lg"
                className="px-8"
              >
                {isLoading ? 'Generating CMA...' : 'Generate CMA Report'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        {results && (
          <div className="grid lg:grid-cols-2 gap-8">
            <div>
              <CompsTable
                comps={results.comps}
                averagePricePerSqft={results.average_price_per_sqft}
                medianSalePrice={results.median_sale_price}
              />
            </div>
            <div>
              <PropertyMap
                centerLat={selectedLat!}
                centerLng={selectedLng!}
                comps={results.comps}
                radius={radius}
              />
            </div>
          </div>
        )}

        {/* Sample Properties */}
        {!results && (
          <div className="mt-12">
            <h3 className="text-2xl font-bold text-center mb-8">Recent Market Activity</h3>
            <div className="grid md:grid-cols-4 gap-6">
              {[
                { img: "https://d64gsuwffb70l.cloudfront.net/68c977a9c1956179e676a625_1758040028779_acd10caf.webp", price: "$485,000", address: "1234 Oak Street", sqft: "2,150" },
                { img: "https://d64gsuwffb70l.cloudfront.net/68c977a9c1956179e676a625_1758040030581_cd724cf6.webp", price: "$625,000", address: "5678 Pine Avenue", sqft: "2,800" },
                { img: "https://d64gsuwffb70l.cloudfront.net/68c977a9c1956179e676a625_1758040032365_f173da78.webp", price: "$395,000", address: "9012 Maple Drive", sqft: "1,950" },
                { img: "https://d64gsuwffb70l.cloudfront.net/68c977a9c1956179e676a625_1758040034156_2e73f366.webp", price: "$550,000", address: "3456 Cedar Lane", sqft: "2,400" }
              ].map((property, index) => (
                <Card key={index} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="aspect-[4/3] overflow-hidden">
                    <img 
                      src={property.img}
                      alt={property.address}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <CardContent className="p-4">
                    <div className="text-xl font-bold text-blue-600 mb-1">{property.price}</div>
                    <div className="text-sm text-gray-600 mb-1">{property.address}</div>
                    <div className="text-sm text-gray-500">{property.sqft} sq ft</div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AppLayout;