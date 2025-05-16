
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { GoogleMap, LoadScript, Marker, InfoWindow } from '@react-google-maps/api';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { MapPin, Search, Building, Gamepad2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

const MAP_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "AIzaSyDh7EA2vee9rUHoDnI5WCZ1mBknpOpoBa0"; // User provided API key

const containerStyle = {
  width: '100%',
  height: '500px',
  borderRadius: '0.5rem',
  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
};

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
    position: { lat: 25.0000, lng: 78.0000 }, // Approximate North/Central India
    type: 'game-origin',
    description: 'Chaturanga, the precursor to chess, is believed to have originated in India around the 7th century.',
  },
  {
    id: 'sarp-rajju-region',
    name: 'Sarp-Rajju Cultural Region (Conceptual)',
    position: { lat: 22.0000, lng: 79.5000 }, // Central India
    type: 'game-origin',
    description: 'Sarp-Rajju (Snakes and Ropes/Ladders) is a game with deep philosophical roots found across India.',
  },
  {
    id: 'sacred-grove-ex',
    name: 'Sample Sacred Grove (Conceptual)',
    position: { lat: 12.9716, lng: 77.5946 }, // Example: Near Bangalore
    type: 'ecological',
    description: 'Sacred groves are communally protected forests, vital for biodiversity.',
  },
];

export default function LocationsPage() {
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [isClient, setIsClient] = useState(false);
  const [mapLoadErrorMessage, setMapLoadErrorMessage] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // State for conceptual layer toggles
  const [showHistorical, setShowHistorical] = useState(true);
  const [showGameOrigins, setShowGameOrigins] = useState(true);
  const [showEcological, setShowEcological] = useState(true);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleMarkerClick = (location: Location) => {
    setSelectedLocation(location);
  };

  const handleMapLoadError = useCallback((error: Error) => {
    console.error("Map loading error:", error);
    setMapLoadErrorMessage(`Failed to load Google Maps. ${error.message}. Please ensure your API key is correct, billing is enabled for your Google Cloud Project, and the Maps JavaScript API is enabled.`);
  }, []);

  const getMarkerIcon = (type: Location['type']) => {
    switch (type) {
      case 'historical':
        return {
          url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%238B4513" width="32" height="32"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>' // Brown temple-like icon
          )}`,
          scaledSize: typeof window !== 'undefined' && window.google ? new google.maps.Size(32, 32) : undefined,
        };
      case 'game-origin':
        return {
          url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%234CAF50" width="32" height="32"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9v-2h2v2zm0-4H9V7h2v5zm4 4h-2v-2h2v2zm0-4h-2V7h2v5z"/></svg>' // Green game-like icon
          )}`,
          scaledSize: typeof window !== 'undefined' && window.google ? new google.maps.Size(32, 32) : undefined,
        };
      case 'ecological':
         return {
          url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23228B22" width="32" height="32"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.17 13.83L15 15.66l-3-3-1.17 1.17-1.41-1.41L12 10.83l3.83-3.83 1.41 1.41L14.66 11l3 3 1.17-1.17 1.41 1.41L16.17 15.83zM7.83 8.17L9 6.34l3 3 1.17-1.17 1.41 1.41L12 11.17l-3.83 3.83-1.41-1.41L9.34 11l-3-3-1.17 1.17-1.41-1.41L7.83 8.17z"/></svg>' // ForestGreen leaf-like icon
          )}`,
          scaledSize: typeof window !== 'undefined' && window.google ? new google.maps.Size(32, 32) : undefined,
        };
      default:
        return undefined; // Default Google Maps marker
    }
  };

  const filteredLocations = sampleLocations.filter(loc => {
    if (loc.type === 'historical' && !showHistorical) return false;
    if (loc.type === 'game-origin' && !showGameOrigins) return false;
    if (loc.type === 'ecological' && !showEcological) return false;
    // Add more filters as needed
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
          Discover historical sites, traditional game origins, and IKS-rich regions on the map.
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
                placeholder="Search for sites (e.g., 'sacred grove', 'stepwell')... (Feature Coming Soon)"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full"
                disabled // Search functionality not yet implemented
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
          {mapLoadErrorMessage && (
            <div className="mb-4 p-4 bg-destructive/10 border border-destructive text-destructive-foreground rounded-md">
              <h3 className="font-semibold">Map Error</h3>
              <p>{mapLoadErrorMessage}</p>
            </div>
          )}
          {isClient ? (
            <LoadScript
              googleMapsApiKey={MAP_API_KEY}
              libraries={['places']}
              onError={handleMapLoadError}
            >
              <GoogleMap
                mapContainerStyle={containerStyle}
                center={indiaCenter}
                zoom={5}
                options={{
                  streetViewControl: false,
                  mapTypeControl: true,
                  fullscreenControl: true,
                  zoomControl: true,
                }}
              >
                {filteredLocations.map((location) => (
                  <Marker
                    key={location.id}
                    position={location.position}
                    onClick={() => handleMarkerClick(location)}
                    title={location.name}
                    icon={getMarkerIcon(location.type)}
                  />
                ))}

                {selectedLocation && (
                  <InfoWindow
                    position={selectedLocation.position}
                    onCloseClick={() => setSelectedLocation(null)}
                  >
                    <div className="p-2 max-w-xs space-y-2">
                      <h3 className="font-bold text-md text-primary">{selectedLocation.name}</h3>
                      <p className="text-sm text-foreground">{selectedLocation.description}</p>
                      {selectedLocation.image && (
                        <img 
                            src={selectedLocation.image} 
                            alt={selectedLocation.name} 
                            className="w-full h-auto rounded-md" 
                            data-ai-hint="location image"
                        />
                      )}
                      {selectedLocation.link && (
                        <a
                          href={selectedLocation.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-accent hover:underline text-sm"
                        >
                          Learn More &rarr;
                        </a>
                      )}
                    </div>
                  </InfoWindow>
                )}
              </GoogleMap>
            </LoadScript>
          ) : (
            <div className="h-[500px] w-full flex items-center justify-center bg-muted rounded-md">
              <p className="text-muted-foreground">Loading Map...</p>
            </div>
          )}
        </CardContent>
         <CardFooter className="border-t pt-4">
            <div className="text-xs text-muted-foreground space-y-1">
              <p><strong>Important: API Key & Billing</strong></p>
              <p>The Google Maps API key used here is for demonstration. In a real application, ensure API keys are secured (e.g., HTTP referrer restrictions) in your Google Cloud Console.</p>
              <p>Google Maps Platform services require <strong className="text-destructive-foreground">billing to be enabled</strong> for the associated Google Cloud Project. If the map doesn't load, please verify your billing status and API key configuration.</p>
              <p>Personalized recommendations, route planning, and advanced search are future enhancements.</p>
            </div>
          </CardFooter>
      </Card>
    </div>
  );
}
