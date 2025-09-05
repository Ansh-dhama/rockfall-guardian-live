import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MapPin, Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Fix for default markers in Leaflet with React
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface MapComponentProps {
  location: { lat: number; lon: number } | null;
  onLocationChange: (lat: number, lon: number) => void;
  radius: number;
  riskRings?: Array<{ lat: number; lon: number; probability: number; tier: string }>;
  onFetchRain: (lat: number, lon: number) => void;
}

const MapComponent = ({ 
  location, 
  onLocationChange, 
  radius, 
  riskRings = [], 
  onFetchRain 
}: MapComponentProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLocating, setIsLocating] = useState(false);
  const { toast } = useToast();

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const map = L.map(mapRef.current).setView([40.7128, -74.0060], 10);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    map.on('click', (e) => {
      const { lat, lng } = e.latlng;
      onLocationChange(lat, lng);
    });

    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [onLocationChange]);

  // Update map markers when location or rings change
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear existing markers and circles
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker || layer instanceof L.Circle) {
        map.removeLayer(layer);
      }
    });

    // Add location marker and radius circle
    if (location) {
      // Main location marker
      const marker = L.marker([location.lat, location.lon])
        .addTo(map)
        .bindPopup(`Location: ${location.lat.toFixed(4)}, ${location.lon.toFixed(4)}`);

      // Radius circle
      L.circle([location.lat, location.lon], {
        radius: radius * 1000, // Convert km to meters
        fillColor: 'blue',
        color: 'blue',
        weight: 2,
        opacity: 0.7,
        fillOpacity: 0.1
      }).addTo(map);

      map.setView([location.lat, location.lon], 12);
    }

    // Add risk ring markers
    riskRings.forEach((ring) => {
      const color = getRiskColor(ring.tier);
      L.circleMarker([ring.lat, ring.lon], {
        radius: 8,
        fillColor: color,
        color: color,
        weight: 2,
        opacity: 0.8,
        fillOpacity: 0.6
      })
        .addTo(map)
        .bindPopup(`Risk: ${ring.tier} (${Math.round(ring.probability * 100)}%)`);
    });
  }, [location, radius, riskRings]);

  const getRiskColor = (tier: string) => {
    switch (tier) {
      case 'LOW': return '#16a34a';
      case 'WATCH': return '#f59e0b';
      case 'WARN': return '#ea580c';
      case 'EVAC': return '#dc2626';
      default: return '#6b7280';
    }
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      toast({
        title: 'Geolocation not supported',
        description: 'Your browser does not support geolocation',
        variant: 'destructive',
      });
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        onLocationChange(latitude, longitude);
        onFetchRain(latitude, longitude);
        setIsLocating(false);
        toast({
          title: 'Location found',
          description: `Updated to your current location`,
        });
      },
      (error) => {
        setIsLocating(false);
        toast({
          title: 'Location error',
          description: 'Could not get your location. Please click on the map instead.',
          variant: 'destructive',
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000
      }
    );
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`
      );
      const results = await response.json();

      if (results.length > 0) {
        const { lat, lon } = results[0];
        onLocationChange(parseFloat(lat), parseFloat(lon));
        toast({
          title: 'Location found',
          description: `Found: ${results[0].display_name}`,
        });
      } else {
        toast({
          title: 'Location not found',
          description: 'Could not find that location. Try a different search term.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Search error',
        description: 'Could not search for location. Please try again.',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* Search Controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          onClick={handleUseMyLocation}
          disabled={isLocating}
          className="field-button flex items-center gap-2"
        >
          <MapPin className="h-4 w-4" />
          {isLocating ? 'Getting Location...' : '📍 Use My Location'}
        </Button>
        
        <div className="flex-1 flex gap-2">
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search city or mine name..."
            className="field-input flex-1"
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
          <Button
            onClick={handleSearch}
            variant="outline"
            className="field-button px-4"
          >
            <Search className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Map */}
      <div className="field-card p-0 overflow-hidden">
        <div ref={mapRef} className="h-80 w-full" />
        {location && (
          <div className="p-3 bg-muted text-sm">
            <strong>Clicked Location:</strong> {location.lat.toFixed(4)}, {location.lon.toFixed(4)}
          </div>
        )}
      </div>
    </div>
  );
};

export default MapComponent;