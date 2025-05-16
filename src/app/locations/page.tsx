
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { GoogleMap, LoadScript, Marker, InfoWindow } from '@react-google-maps/api';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { MapPin, Search, Building, Gamepad2, Filter, AlertTriangle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import Image from 'next/image';

const MAP_API_KEY = "AIzaSyDh7EA2vee9rUHoDnI5WCZ1mBknpOpoBa0"; 

const indiaCenter = {
  lat: 20.5937,
  lng: 78.9629,
};

const mapContainerStyle = {
  height: '500px',
  width: '100%',
  borderRadius: '0.5rem',
  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
};

interface Location {
  id: string;
  name: string;
  position: { lat: number; lng: number };
  type: 'historical' | 'game-origin' | 'ecological-landmark' | 'festival-site';
  description: string;
  image?: string;
  dataAiHint?: string; // Added for consistency with other image uses
  link?: string;
  icon?: string; // URL to a custom marker icon
}

const sampleLocations: Location[] = [
  {
    id: 'hampi',
    name: 'Hampi UNESCO World Heritage Site',
    position: { lat: 15.3350, lng: 76.4600 },
    type: 'historical',
    description: 'Ancient capital of the Vijayanagara Empire, rich in temples and ruins showcasing Dravidian architecture.',
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'ancient ruins',
    link: 'https://en.wikipedia.org/wiki/Hampi',
  },
  {
    id: 'chaturanga-origin',
    name: 'Chaturanga Origin Area (Conceptual)',
    position: { lat: 25.0000, lng: 78.0000 }, // General North India region
    type: 'game-origin',
    description: 'Chaturanga, the precursor to chess, is believed to have originated in India around the 7th century.',
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'chess board',
  },
  {
    id: 'sarp-rajju-region',
    name: 'Sarp-Rajju Cultural Region (Conceptual)',
    position: { lat: 22.0000, lng: 79.5000 }, // Central India
    type: 'game-origin',
    description: 'Sarp-Rajju (Snakes and Ropes/Ladders) is a game with deep philosophical roots found across India.',
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'board game',
  },
  {
    id: 'western-ghats',
    name: 'Western Ghats Biodiversity Hotspot',
    position: { lat: 10.000, lng: 77.0000 },
    type: 'ecological-landmark',
    description: 'A UNESCO World Heritage site, one of the world\'s eight "hottest hotspots" of biological diversity.',
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'mountain forest',
    link: 'https://en.wikipedia.org/wiki/Western_Ghats',
  },
   {
    id: 'kumbh-mela',
    name: 'Kumbh Mela Site (e.g., Prayagraj)',
    position: { lat: 25.4440, lng: 81.8439 },
    type: 'festival-site',
    description: 'One of the largest peaceful gatherings in the world, where Hindus bathe in sacred rivers.',
    image: 'https://placehold.co/150x100.png',
    dataAiHint: 'festival crowd',
  }
];

const getMarkerIconUrl = (type: Location['type']) => {
  // Using different colored default Google Maps markers for distinction
  switch (type) {
    case 'historical': return 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png';
    case 'game-origin': return 'https://maps.google.com/mapfiles/ms/icons/green-dot.png';
    case 'ecological-landmark': return 'https://maps.google.com/mapfiles/ms/icons/yellow-dot.png';
    case 'festival-site': return 'https://maps.google.com/mapfiles/ms/icons/purple-dot.png';
    default: return 'https://maps.google.com/mapfiles/ms/icons/red-dot.png';
  }
};


export default function LocationsPage() {
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [mapLoadErrorMessage, setMapLoadErrorMessage] = useState<string | null>(null);

  const [filterState, setFilterState] = useState({
    historical: true,
    gameOrigins: true,
    ecologicalLandmarks: true,
    festivalSites: true,
  });

  // Check if window is defined to prevent SSR issues with LoadScript
  const [isClient, setIsClient] = useState(false);
  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleMarkerClick = (location: Location) => {
    setSelectedLocation(location);
  };

  const handleFilterChange = (filterName: keyof typeof filterState) => {
    setFilterState(prev => ({ ...prev, [filterName]: !prev[filterName] }));
  };

  const handleMapLoadError = useCallback((error: Error) => {
    console.error("Map loading error:", error);
    // Set a user-friendly message. The actual error object might contain more details.
    setMapLoadErrorMessage(`Failed to load Google Maps. ${error.message}. Please ensure your API key is correct, billing is enabled for your Google Cloud Project, and the Maps JavaScript API is enabled.`);
  }, []);

  const filteredLocations = sampleLocations.filter(loc => {
    if (loc.type === 'historical' && !filterState.historical) return false;
    if (loc.type === 'game-origin' && !filterState.gameOrigins) return false;
    if (loc.type === 'ecological-landmark' && !filterState.ecologicalLandmarks) return false;
    if (loc.type === 'festival-site' && !filterState.festivalSites) return false;
    // Basic search term matching (can be expanded)
    if (searchTerm && !loc.name.toLowerCase().includes(searchTerm.toLowerCase()) && !loc.description.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  let infoWindowPixelOffset;
  if (typeof window !== 'undefined' && window.google && window.google.maps && window.google.maps.Size) {
    infoWindowPixelOffset = new window.google.maps.Size(0, -30);
  }


  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8 space-y-8">
      <header className="space-y-2">
        <div className="flex items-center gap-3">
          <MapPin className="h-10 w-10 text-primary" />
          <h1 className="text-4xl font-bold tracking-tight text-foreground">Explore IKS Locations</h1>
        </div>
        <p className="text-lg text-muted-foreground">
          Discover historical sites, traditional game origins, and IKS-rich regions.
          (Map feature requires Google Cloud Project setup with Maps API & Billing enabled)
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
                placeholder="Search sites (e.g., Hampi, Sacred Grove)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full"
              />
            </div>
            <Button onClick={() => {/* Implement search logic if needed, filtering is live */}} className="bg-accent hover:bg-accent/90 text-accent-foreground">
              <Filter className="mr-2 h-4 w-4" /> Apply Filters
            </Button>
          </div>
          <div className="space-y-2">
            <p className="font-medium text-foreground">Filter Layers:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-2 items-center">
              {(Object.keys(filterState) as Array<keyof typeof filterState>).map((key) => (
                <div key={key} className="flex items-center space-x-2">
                  <Checkbox
                    id={key}
                    checked={filterState[key]}
                    onCheckedChange={() => handleFilterChange(key)}
                  />
                  <Label htmlFor={key} className="text-sm font-normal text-muted-foreground capitalize">
                    {key.replace(/([A-Z])/g, ' $1').trim()} 
                  </Label>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
      
      {mapLoadErrorMessage && (
        <Card className="bg-destructive/10 border-destructive">
          <CardHeader>
            <CardTitle className="text-destructive-foreground flex items-center">
              <AlertTriangle className="mr-2 h-5 w-5" /> Map Error
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-destructive-foreground">{mapLoadErrorMessage}</p>
            <p className="text-sm text-destructive-foreground/80 mt-2">
              This usually means there's an issue with the Google Maps API key or billing is not enabled on the associated Google Cloud Project.
              Please check the browser console for more specific error messages from Google.
            </p>
          </CardContent>
        </Card>
      )}

      {isClient && !mapLoadErrorMessage && (
        <LoadScript googleMapsApiKey={MAP_API_KEY} onError={handleMapLoadError} loadingElement={<div className="text-center p-4">Loading map...</div>}>
          <GoogleMap
            mapContainerStyle={mapContainerStyle}
            center={selectedLocation ? selectedLocation.position : indiaCenter}
            zoom={selectedLocation ? 12 : 5}
            options={{
              streetViewControl: false,
              mapTypeControl: true,
              fullscreenControl: true,
            }}
          >
            {filteredLocations.map((location) => {
              const iconUrl = getMarkerIconUrl(location.type);
              let markerIconConfig;
              if (typeof window !== 'undefined' && window.google && window.google.maps && window.google.maps.Size) {
                markerIconConfig = {
                  url: iconUrl,
                  scaledSize: new window.google.maps.Size(30, 30),
                };
              } else {
                markerIconConfig = iconUrl; // Fallback to URL string
              }
              return (
                <Marker
                  key={location.id}
                  position={location.position}
                  onClick={() => handleMarkerClick(location)}
                  icon={markerIconConfig}
                />
              );
            })}
            {selectedLocation && (
              <InfoWindow
                position={selectedLocation.position}
                onCloseClick={() => setSelectedLocation(null)}
                options={{
                    pixelOffset: infoWindowPixelOffset
                }}
              >
                <div className="p-1 max-w-xs text-sm">
                  <h3 className="font-bold text-md mb-1 text-primary">{selectedLocation.name}</h3>
                  {selectedLocation.image && (
                    <div className="relative w-full h-24 mb-2 rounded overflow-hidden">
                        <Image 
                            src={selectedLocation.image} 
                            alt={selectedLocation.name} 
                            fill
                            style={{objectFit: "cover"}}
                            data-ai-hint={selectedLocation.dataAiHint || "location image"}
                        />
                    </div>
                  )}
                  <p className="text-muted-foreground mb-2">{selectedLocation.description}</p>
                  {selectedLocation.link && (
                    <Button asChild variant="link" size="sm" className="p-0 h-auto text-xs">
                      <a href={selectedLocation.link} target="_blank" rel="noopener noreferrer">
                        Learn More &rarr;
                      </a>
                    </Button>
                  )}
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        </LoadScript>
      )}
      {!isClient && <div className="text-center p-4">Initializing map components...</div>}
    </div>
  );
}
