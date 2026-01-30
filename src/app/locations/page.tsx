
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { GoogleMap, LoadScript, Marker, InfoWindow } from '@react-google-maps/api';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { MapPin, Building, Gamepad2, Filter, AlertTriangle, BookOpenCheck, ExternalLink } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import type { Location } from '@/types/iks';
import Link from 'next/link';
import { locations } from '@/content/locations';

const MAP_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ""; 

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

const getMarkerIconUrl = (type: Location['type']) => {
  switch (type) {
    case 'historical': return 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png';
    case 'game-origin': return 'https://maps.google.com/mapfiles/ms/icons/green-dot.png';
    case 'ecological-landmark': return 'https://maps.google.com/mapfiles/ms/icons/yellow-dot.png';
    case 'festival-site': return 'https://maps.google.com/mapfiles/ms/icons/purple-dot.png';
    case 'iks-research-center': return 'https://maps.google.com/mapfiles/ms/icons/orange-dot.png'; 
    default: return 'https://maps.google.com/mapfiles/ms/icons/red-dot.png';
  }
};


export default function LocationsPage() {
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [mapLoadErrorMessage, setMapLoadErrorMessage] = useState<string | null>(null);
  const { language, t } = useLanguage();

  const filterOptions = [
    { id: 'historical', labelKey: 'locationsFilterHistorical' },
    { id: 'gameOrigins', labelKey: 'locationsFilterGameOrigins' },
    { id: 'ecologicalLandmarks', labelKey: 'locationsFilterEcological' },
    { id: 'festivalSites', labelKey: 'locationsFilterFestivals' },
    { id: 'iksResearchCenters', labelKey: 'locationsFilterResearch' },
  ] as const;
  
  type FilterKeys = typeof filterOptions[number]['id'];

  const [filterState, setFilterState] = useState<Record<FilterKeys, boolean>>({
    historical: true,
    gameOrigins: true,
    ecologicalLandmarks: true,
    festivalSites: true,
    iksResearchCenters: true, 
  });

  const [isClient, setIsClient] = useState(false);
  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleMarkerClick = (location: Location) => {
    setSelectedLocation(location);
  };

  const handleFilterChange = (filterName: FilterKeys) => {
    setFilterState(prev => ({ ...prev, [filterName]: !prev[filterName] }));
    setSelectedLocation(null); 
  };

  const handleMapLoadError = useCallback((error: Error) => {
    console.error("Map loading error:", error);
    if (error.message.includes('BillingNotEnabledMapError')) {
      setMapLoadErrorMessage(t('locationsMapBillingError'));
    } else {
      setMapLoadErrorMessage(t('locationsMapLoadError', { message: error.message }));
    }
  }, [t]);

  const filteredLocations = locations.filter(loc => {
    if (loc.type === 'historical' && !filterState.historical) return false;
    if (loc.type === 'game-origin' && !filterState.gameOrigins) return false;
    if (loc.type === 'ecological-landmark' && !filterState.ecologicalLandmarks) return false;
    if (loc.type === 'festival-site' && !filterState.festivalSites) return false;
    if (loc.type === 'iks-research-center' && !filterState.iksResearchCenters) return false; 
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
          <h1 className="text-4xl font-bold tracking-tight text-foreground">{t('iksLocationsTitle')}</h1>
        </div>
        <p className="text-lg text-muted-foreground">
          {t('locationsPageDescription')}
        </p>
      </header>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-xl font-semibold text-primary flex items-center">
            <Filter className="mr-2 h-5 w-5" /> {t('locationsFilterTitle')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-2 items-center">
              {filterOptions.map((filter) => (
                <div key={filter.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={filter.id}
                    checked={filterState[filter.id as FilterKeys]}
                    onCheckedChange={() => handleFilterChange(filter.id as FilterKeys)}
                    aria-label={t('locationsFilterAriaLabel', { filterName: t(filter.labelKey) })}
                  />
                  <Label htmlFor={filter.id} className="text-sm font-normal text-muted-foreground capitalize">
                    {t(filter.labelKey)}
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
              <AlertTriangle className="mr-2 h-5 w-5" /> {t('locationsMapErrorTitle')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-destructive-foreground">{mapLoadErrorMessage}</p>
            <p className="text-sm text-destructive-foreground/80 mt-2">
              {t('locationsMapErrorGuidance')}
            </p>
          </CardContent>
        </Card>
      )}

      {isClient && !mapLoadErrorMessage && (
        <LoadScript googleMapsApiKey={MAP_API_KEY} onError={handleMapLoadError} loadingElement={<div className="text-center p-4">{t('locationsMapLoading')}</div>}>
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
              let markerIconConfig;
              const iconUrl = getMarkerIconUrl(location.type);
              if (typeof window !== 'undefined' && window.google && window.google.maps && window.google.maps.Size) {
                markerIconConfig = {
                  url: iconUrl,
                  scaledSize: new window.google.maps.Size(30, 30),
                };
              } else {
                markerIconConfig = iconUrl; 
              }
              return (
                <Marker
                  key={location.id}
                  position={location.position}
                  onClick={() => handleMarkerClick(location)}
                  icon={markerIconConfig}
                  title={location.name[language] || location.name.en}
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
                <div className="p-1 max-w-xs text-sm font-sans">
                  {selectedLocation.image && (
                    <img 
                      src={selectedLocation.image}
                      alt={selectedLocation.name[language] || selectedLocation.name.en}
                      className="w-full h-auto rounded-md mb-2 shadow-md"
                      data-ai-hint={selectedLocation.dataAiHint}
                    />
                  )}
                  <h3 className="font-bold text-md mb-1 text-primary">{selectedLocation.name[language] || selectedLocation.name.en}</h3>
                  <p className="text-muted-foreground mb-2">{selectedLocation.description[language] || selectedLocation.description.en}</p>
                   {selectedLocation.link && (
                    <Button variant="outline" size="sm" asChild className="text-xs">
                      <Link href={selectedLocation.link} target="_blank" rel="noopener noreferrer">
                        {t('learnMoreButton') || 'Learn More'} <ExternalLink className="ml-1 h-3 w-3"/>
                      </Link>
                    </Button>
                  )}
                </div>
              </InfoWindow>
            )}
          </GoogleMap>
        </LoadScript>
      )}
      {!isClient && <div className="text-center p-4">{t('locationsMapInitializing')}</div>}
    </div>
  );
}
