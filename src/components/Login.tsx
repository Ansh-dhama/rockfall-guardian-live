import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import logo from '@/assets/rockfall-logo.png';

interface LoginProps {
  onLoginSuccess: (email: string) => void;
}

const Login = ({ onLoginSuccess }: LoginProps) => {
  const [email, setEmail] = useState('');
  const [appPassword, setAppPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          appPassword,
        }),
      });

      const data = await response.json();

      if (data.ok) {
        toast({
          title: 'Signed in successfully',
          description: `Welcome back! Logged in as ${data.email}`,
        });
        onLoginSuccess(data.email);
      } else {
        toast({
          title: 'Sign in failed',
          description: data.error || 'Invalid credentials',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Connection error',
        description: 'Could not reach server. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="field-card w-full max-w-md">
        <CardHeader className="text-center">
          <img 
            src={logo} 
            alt="Rockfall Innovators"
            className="h-16 mx-auto mb-4 object-contain"
          />
          <CardTitle className="text-2xl font-bold">Rockfall Innovators</CardTitle>
          <p className="text-muted-foreground">
            Sign in to access the risk prediction system
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-base font-semibold">
                Gmail Address
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your.email@gmail.com"
                className="field-input"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password" className="text-base font-semibold">
                App Password
              </Label>
              <Input
                id="password"
                type="password"
                value={appPassword}
                onChange={(e) => setAppPassword(e.target.value)}
                placeholder="16-character app password"
                className="field-input"
                required
              />
              <p className="text-sm text-muted-foreground">
                Use a Gmail App Password:{' '}
                <span className="font-medium">
                  Google Account → Security → App passwords
                </span>
              </p>
            </div>

            <Button 
              type="submit" 
              className="field-button w-full"
              disabled={isLoading}
            >
              {isLoading ? 'Signing In...' : 'Sign In'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;