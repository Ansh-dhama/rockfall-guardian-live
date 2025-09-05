import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import Login from './Login';
import Header from './Header';
import MapComponent from './MapComponent';
import InputPanel from './InputPanel';
import ResultPanel from './ResultPanel';
import AlertsPanel from './AlertsPanel';
import AlertBanner from './AlertBanner';
import AboutModal from './AboutModal';
import { Button } from '@/components/ui/button';

interface RiskResult {
  probability: number;
  tier: 'LOW' | 'WATCH' | 'WARN' | 'EVAC';
  rationale: string[];
  lat: number;
  lon: number;
  radiusKm: number;
  ring?: Array<{ lat: number; lon: number; probability: number; tier: string }>;
}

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

const RockfallApp = () => {
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [location, setLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [rainAmount, setRainAmount] = useState(15);
  const [riskResult, setRiskResult] = useState<RiskResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [alertBanner, setAlertBanner] = useState<{ tier: 'WARN' | 'EVAC'; probability: number } | null>(null);
  const [showAbout, setShowAbout] = useState(false);
  const { toast } = useToast();

  // Check authentication status on load
  useEffect(() => {
    checkAuthStatus();
  }, []);

  // Apply theme classes
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    document.body.classList.toggle('text-lg', largeText);
  }, [darkMode, largeText]);

  const checkAuthStatus = async () => {
    try {
      const response = await fetch('/api/auth/status');
      const data = await response.json();
      if (data.signedIn) {
        setIsSignedIn(true);
        setUserEmail(data.email);
      }
    } catch (error) {
      console.error('Failed to check auth status:', error);
    }
  };

  const handleLoginSuccess = (email: string) => {
    setIsSignedIn(true);
    setUserEmail(email);
  };

  const handleSignOut = async () => {
    try {
      await fetch('/api/auth/signout', { method: 'POST' });
      setIsSignedIn(false);
      setUserEmail(null);
      toast({
        title: 'Signed out',
        description: 'You have been signed out successfully',
      });
    } catch (error) {
      toast({
        title: 'Sign out failed',
        description: 'Could not sign out. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleLocationChange = (lat: number, lon: number) => {
    setLocation({ lat, lon });
    
    // Auto-fetch place name for display
    fetchPlaceName(lat, lon);
  };

  const fetchPlaceName = async (lat: number, lon: number) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`
      );
      const data = await response.json();
      if (data.display_name) {
        toast({
          title: 'Location updated',
          description: `Place: ${data.display_name.split(',').slice(0, 2).join(',')}`,
        });
      }
    } catch (error) {
      console.error('Failed to fetch place name:', error);
    }
  };

  const handleFetchRain = async (lat: number, lon: number) => {
    try {
      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=precipitation&past_days=1&forecast_days=1&timezone=auto`
      );
      const data = await response.json();
      
      if (data.hourly?.precipitation) {
        // Sum last 24 hours of precipitation
        const last24Hours = data.hourly.precipitation.slice(0, 24);
        const totalRain = last24Hours.reduce((sum: number, val: number) => sum + (val || 0), 0);
        setRainAmount(Math.round(totalRain));
        
        toast({
          title: 'Weather data updated',
          description: `Rain in last 24h: ${Math.round(totalRain)}mm`,
        });
      }
    } catch (error) {
      toast({
        title: 'Weather fetch failed',
        description: 'Could not fetch weather data. Please set rain manually.',
        variant: 'destructive',
      });
    }
  };

  const handlePredict = async (inputData: InputData) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(inputData),
      });

      const data = await response.json();
      setRiskResult(data);

      // Show alert banner for WARN/EVAC
      if (data.tier === 'WARN' || data.tier === 'EVAC') {
        setAlertBanner({
          tier: data.tier,
          probability: data.probability,
        });
      }

      toast({
        title: 'Risk assessment complete',
        description: `Risk level: ${data.tier} (${Math.round(data.probability * 100)}%)`,
      });
    } catch (error) {
      toast({
        title: 'Prediction failed',
        description: 'Could not reach prediction service. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendTestAlert = async () => {
    try {
      const response = await fetch('/api/alerts/test', { method: 'POST' });
      const data = await response.json();
      
      if (data.ok) {
        toast({
          title: 'Test alert sent',
          description: 'Check your email for the test alert',
        });
      }
    } catch (error) {
      toast({
        title: 'Test alert failed',
        description: 'Could not send test alert. Please try again.',
        variant: 'destructive',
      });
    }
  };

  if (!isSignedIn) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Alert Banner */}
      <AlertBanner
        tier={alertBanner?.tier || null}
        probability={alertBanner?.probability || 0}
        onDismiss={() => setAlertBanner(null)}
        soundEnabled={soundEnabled}
      />

      {/* Header */}
      <Header
        userEmail={userEmail}
        onSignOut={handleSignOut}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
        largeText={largeText}
        onToggleLargeText={() => setLargeText(!largeText)}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled(!soundEnabled)}
      />

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {/* Map Section */}
        <section className="mb-8">
          <MapComponent
            location={location}
            onLocationChange={handleLocationChange}
            radius={5} // This should come from InputPanel state, but simplified for now
            riskRings={riskResult?.ring}
            onFetchRain={handleFetchRain}
          />
        </section>

        {/* Panels Section */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Input Panel */}
          <div>
            <InputPanel
              location={location}
              onPredict={handlePredict}
              onSendTestAlert={handleSendTestAlert}
              isLoading={isLoading}
              rainAmount={rainAmount}
              onRainChange={setRainAmount}
            />
          </div>

          {/* Result Panel */}
          <div>
            <ResultPanel
              result={riskResult}
              isLoading={isLoading}
            />
          </div>

          {/* Alerts Panel */}
          <div>
            <AlertsPanel userEmail={userEmail} />
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/30 py-4 mt-12">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
            <div>
              © Rockfall Innovators • Prototype — not a certified early-warning system.
            </div>
            <Button
              variant="link"
              size="sm"
              onClick={() => setShowAbout(true)}
              className="text-muted-foreground h-auto p-0"
            >
              About
            </Button>
          </div>
        </div>
      </footer>

      {/* About Modal */}
      <AboutModal
        isOpen={showAbout}
        onClose={() => setShowAbout(false)}
      />
    </div>
  );
};

export default RockfallApp;