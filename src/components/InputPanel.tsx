import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, Send } from 'lucide-react';

interface InputData {
  lat: number;
  lon: number;
  radiusKm: number;
  rain24hMm: number;
  sensorAnomaly: number;
  recentBlast: boolean;
  oldVoidsKnown: boolean;
  peopleInside: number;
}

interface InputPanelProps {
  location: { lat: number; lon: number } | null;
  onPredict: (data: InputData) => void;
  onSendTestAlert: () => void;
  isLoading: boolean;
  rainAmount: number;
  onRainChange: (amount: number) => void;
}

const InputPanel = ({
  location,
  onPredict,
  onSendTestAlert,
  isLoading,
  rainAmount,
  onRainChange,
}: InputPanelProps) => {
  const [radius, setRadius] = useState(5);
  const [sensorAnomaly, setSensorAnomaly] = useState(0.15);
  const [recentBlast, setRecentBlast] = useState(false);
  const [oldVoids, setOldVoids] = useState(false);
  const [peopleCount, setPeopleCount] = useState(25);

  const handlePredict = () => {
    if (!location) return;

    onPredict({
      lat: location.lat,
      lon: location.lon,
      radiusKm: radius,
      rain24hMm: rainAmount,
      sensorAnomaly,
      recentBlast,
      oldVoidsKnown: oldVoids,
      peopleInside: peopleCount,
    });
  };

  return (
    <Card className="field-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5" />
          Risk Assessment Inputs
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Location Display */}
        <div>
          <Label className="text-base font-semibold">Location</Label>
          <div className="mt-1 text-sm text-muted-foreground">
            {location 
              ? `${location.lat.toFixed(4)}, ${location.lon.toFixed(4)}`
              : '— (click map or use location)'
            }
          </div>
        </div>

        {/* Radius */}
        <div className="space-y-3">
          <Label htmlFor="radius" className="text-base font-semibold">
            Radius (km): {radius}
          </Label>
          <Input
            id="radius"
            type="number"
            min="1"
            max="50"
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
            className="field-input"
          />
        </div>

        {/* Rain */}
        <div className="space-y-3">
          <Label className="text-base font-semibold">
            Rain last 24h (mm): {rainAmount}
          </Label>
          <Slider
            value={[rainAmount]}
            onValueChange={(value) => onRainChange(value[0])}
            max={120}
            step={1}
            className="w-full"
          />
          <div className="text-xs text-muted-foreground">
            Auto-updated when using "My Location"
          </div>
        </div>

        {/* Sensor Anomaly */}
        <div className="space-y-3">
          <Label className="text-base font-semibold">
            Sensor anomaly (0-1): {sensorAnomaly.toFixed(2)}
          </Label>
          <Slider
            value={[sensorAnomaly]}
            onValueChange={(value) => setSensorAnomaly(value[0])}
            max={1}
            step={0.05}
            className="w-full"
          />
        </div>

        {/* Boolean Inputs */}
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <Checkbox
              id="recentBlast"
              checked={recentBlast}
              onCheckedChange={(checked) => setRecentBlast(checked === true)}
            />
            <Label htmlFor="recentBlast" className="text-base font-medium cursor-pointer">
              Recent blasting (&lt;2h)
            </Label>
          </div>

          <div className="flex items-center space-x-3">
            <Checkbox
              id="oldVoids"
              checked={oldVoids}
              onCheckedChange={(checked) => setOldVoids(checked === true)}
            />
            <Label htmlFor="oldVoids" className="text-base font-medium cursor-pointer">
              Old voids/holes known nearby
            </Label>
          </div>
        </div>

        {/* People Count */}
        <div className="space-y-3">
          <Label htmlFor="people" className="text-base font-semibold">
            People inside radius
          </Label>
          <Input
            id="people"
            type="number"
            min="0"
            max="1000"
            value={peopleCount}
            onChange={(e) => setPeopleCount(Number(e.target.value))}
            className="field-input"
          />
        </div>

        {/* Action Buttons */}
        <div className="space-y-3 pt-4 border-t">
          <Button
            onClick={handlePredict}
            disabled={!location || isLoading}
            className="field-button w-full"
          >
            {isLoading ? 'Predicting...' : 'Predict Risk'}
          </Button>

          <Button
            onClick={onSendTestAlert}
            variant="outline"
            className="field-button w-full flex items-center gap-2"
          >
            <Send className="h-4 w-4" />
            Send Test Alert
          </Button>
        </div>

        {/* Current Status */}
        <div className="text-xs text-muted-foreground pt-2 border-t">
          <div>Radius: {radius} km</div>
          <div>Location: {location ? `${location.lat.toFixed(4)}, ${location.lon.toFixed(4)}` : 'Not set'}</div>
        </div>
      </CardContent>
    </Card>
  );
};

export default InputPanel;