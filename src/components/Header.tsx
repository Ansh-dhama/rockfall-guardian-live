import { Button } from '@/components/ui/button';
import { Moon, Sun, Type, Volume2, VolumeX } from 'lucide-react';
import logo from '@/assets/rockfall-logo.png';

interface HeaderProps {
  userEmail: string | null;
  onSignOut: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  largeText: boolean;
  onToggleLargeText: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

const Header = ({
  userEmail,
  onSignOut,
  darkMode,
  onToggleDarkMode,
  largeText,
  onToggleLargeText,
  soundEnabled,
  onToggleSound,
}: HeaderProps) => {
  return (
    <header className="bg-card border-b-2 border-border shadow-lg">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo and Brand */}
          <div className="flex items-center space-x-3">
            <img 
              src={logo} 
              alt="Rockfall Innovators"
              className="h-10 object-contain"
            />
            <h1 className="text-xl font-bold text-foreground">
              Rockfall Innovators
            </h1>
          </div>

          {/* Controls */}
          <div className="flex items-center space-x-2">
            {/* User Status */}
            {userEmail ? (
              <div className="flex items-center space-x-3">
                <div className="hidden sm:block">
                  <div className="text-sm">
                    <span className="text-muted-foreground">Email alerts: </span>
                    <span className="text-green-600 font-semibold">
                      Signed in as {userEmail}
                    </span>
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={onSignOut}
                  className="field-button h-10"
                >
                  Sign Out
                </Button>
              </div>
            ) : (
              <div className="text-sm text-amber-600 font-semibold">
                Not configured — Sign in required
              </div>
            )}

            {/* Toggle Controls */}
            <div className="flex space-x-1">
              <Button
                variant="outline"
                size="sm"
                onClick={onToggleDarkMode}
                className="h-10 w-10"
                title="Toggle dark mode"
              >
                {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={onToggleLargeText}
                className="h-10 w-10"
                title="Toggle text size"
              >
                <Type className={`h-4 w-4 ${largeText ? 'scale-125' : ''}`} />
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={onToggleSound}
                className="h-10 w-10"
                title="Toggle sound alerts"
              >
                {soundEnabled ? (
                  <Volume2 className="h-4 w-4" />
                ) : (
                  <VolumeX className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;