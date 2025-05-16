
'use client';

import React, { useState, useEffect, useCallback } from 'react';
// GoogleMap, LoadScript, Marker, InfoWindow components are no longer imported directly
// as the map loading is being temporarily disabled.
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { MapPin, Search, Building, Gamepad2, AlertTriangle } from 'lucide-react'; // Added AlertTriangle
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

// The API key constant is kept for future re-enablement, but not actively used in this version.
// const MAP_API_KEY = "AIzaSyDh7EA2vee9rUHoDnI5WCZ1mBknpOpoBa0"; 

const indiaCenter = {
  lat: 20.5937,
  lng: 78.9629,
};

interface Location {
  id: string;
  name: string;
  position: { lat: number; lng: number };
  type: 'historical' | 'game-origin' | 'ecological' | 'festival';
  description: string;
  image?: string;
  link?: string;
}

const sampleLocations: Location[] = [
  {
    id: 'hampi',
    name: 'Hampi UNESCO World Heritage Site',
    position: { lat: 15.3350, lng: 76.4600 },
    type: 'historical',
    description: 'Ancient capital of the Vijayanagara Empire, rich in temples and ruins.',
    image: 'https://placehold.co/150x100.png',
    link: 'https://en.wikipedia.org/wiki/Hampi',
  },
  {
    id: 'chaturanga-origin',
    name: 'Chaturanga Origin Area (Conceptual)',
    position: { lat: 25.0000, lng: 78.0000 },
    type: 'game-origin',
    description: 'Chaturanga, the precursor to chess, is believed to have originated in India around the 7th century.',
  },
  {
    id: 'sarp-rajju-region',
    name: 'Sarp-Rajju Cultural Region (Conceptual)',
    position: { lat: 22.0000, lng: 79.5000 },
    type: 'game-origin',
    description: 'Sarp-Rajju (Snakes and Ropes/Ladders) is a game with deep philosophical roots found across India.',
  },
  {
    id: 'sacred-grove-ex',
    name: 'Sample Sacred Grove (Conceptual)',
    position: { lat: 12.9716, lng: 77.5946 },
    type: 'ecological',
    description: 'Sacred groves are communally protected forests, vital for biodiversity.',
  },
];

export default function LocationsPage() {
  // State variables related to map functionality are commented out or removed
  // const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  // const [isClient, setIsClient] = useState(false);
  // const [mapLoadErrorMessage, setMapLoadErrorMessage] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [showHistorical, setShowHistorical] = useState(true);
  const [showGameOrigins, setShowGameOrigins] = useState(true);
  const [showEcological, setShowEcological] = useState(true);

  // useEffect(() => {
  //   setIsClient(true);
  // }, []);

  // const handleMarkerClick = (location: Location) => {
  //   setSelectedLocation(location);
  // };

  // const handleMapLoadError = useCallback((error: Error) => {
  //   console.error("Map loading error:", error);
  //   setMapLoadErrorMessage(`Failed to load Google Maps. ${error.message}. Please ensure your API key is correct, billing is enabled for your Google Cloud Project, and the Maps JavaScript API is enabled.`);
  // }, []);
  
  // const getMarkerIcon = (type: Location['type']) => { /* ... icon logic removed for brevity ... */ };

  const filteredLocations = sampleLocations.filter(loc => {
    if (loc.type === 'historical' && !showHistorical) return false;
    if (loc.type === 'game-origin' && !showGameOrigins) return false;
    if (loc.type === 'ecological' && !showEcological) return false;
    return true;
  });

  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8 space-y-8">
      <header className="space-y-2">
        <div className="flex items-center gap-3">
          <MapPin className="h-10 w-10 text-primary" />
          <h1 className="text-4xl font-bold tracking-tight text-foreground">Explore IKS Locations</h1>
        </div>
        <p className="text-lg text-muted-foreground">
          Discover historical sites, traditional game origins, and IKS-rich regions. (Interactive map feature pending API configuration).
        </p>
      </header>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-primary">Find IKS Locations</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-grow">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search for sites... (Feature Coming Soon)"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full"
                disabled 
              />
            </div>
            <Button disabled>Search</Button> 
          </div>
          <div className="space-y-2">
            <p className="font-medium text-foreground">Filter Layers (Conceptual):</p>
            <div className="flex flex-wrap gap-x-4 gap-y-2 items-center">
              <div className="flex items-center space-x-2">
                <Checkbox id="historical" checked={showHistorical} onCheckedChange={(checked) => setShowHistorical(!!checked)} />
                <Label htmlFor="historical" className="text-sm font-normal text-muted-foreground">Historical Sites</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="gameOrigins" checked={showGameOrigins} onCheckedChange={(checked) => setShowGameOrigins(!!checked)} />
                <Label htmlFor="gameOrigins" className="text-sm font-normal text-muted-foreground">Game Origins</Label>
              </div>
               <div className="flex items-center space-x-2">
                <Checkbox id="ecological" checked={showEcological} onCheckedChange={(checked) => setShowEcological(!!checked)} />
                <Label htmlFor="ecological" className="text-sm font-normal text-muted-foreground">Ecological Landmarks</Label>
              </div>
            </div>
             <p className="text-xs text-muted-foreground mt-1">Full filtering and layer toggling coming soon.</p>
          </div>
        </CardContent>
      </Card>
      
      <Card className="shadow-xl">
        <CardHeader>
          <div className="flex items-center">
            <MapPin className="h-6 w-6 mr-2 text-primary" />
            <CardTitle className="text-2xl font-semibold text-primary">Interactive IKS Map</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
            <div className="h-[400px] w-full flex flex-col items-center justify-center bg-muted rounded-md p-6 text-center">
              <AlertTriangle className="h-16 w-16 text-destructive mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">Interactive Map Temporarily Unavailable</h3>
              <p className="text-muted-foreground mb-1">
                To use this feature, the Google Maps JavaScript API needs to be correctly configured with a valid API key and an active billing account on the associated Google Cloud Project.
              </p>
              <p className="text-sm text-muted-foreground">
                Please ensure these are set up in your Google Cloud Console. Once configured, this section will display an interactive map of IKS locations.
              </p>
            </div>
        </CardContent>
      </Card>

      {/* Display conceptual list of locations if needed */}
      {filteredLocations.length > 0 && (
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Sample IKS Locations (Conceptual List)</CardTitle>
            <CardDescription>Here are some examples of locations that would be shown on the map:</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {filteredLocations.map(loc => (
                <li key={loc.id} className="p-2 border-b last:border-b-0">
                  <h4 className="font-semibold text-foreground">{loc.name} ({loc.type})</h4>
                  <p className="text-sm text-muted-foreground">{loc.description}</p>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
