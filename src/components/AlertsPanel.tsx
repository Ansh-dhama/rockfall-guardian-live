import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Mail, Users, Clock, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Alert {
  ts: number;
  level: 'LOW' | 'WATCH' | 'WARN' | 'EVAC';
  subject: string;
  body: string;
}

interface AlertsPanelProps {
  userEmail: string | null;
}

const AlertsPanel = ({ userEmail }: AlertsPanelProps) => {
  const [subscriptionEmail, setSubscriptionEmail] = useState('');
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [subscribers, setSubscribers] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  // Fetch alerts and subscribers
  useEffect(() => {
    fetchAlerts();
    fetchSubscribers();
  }, []);

  const fetchAlerts = async () => {
    try {
      const response = await fetch('/api/alerts?limit=20');
      const data = await response.json();
      setAlerts(data);
    } catch (error) {
      console.error('Failed to fetch alerts:', error);
    }
  };

  const fetchSubscribers = async () => {
    try {
      const response = await fetch('/api/alerts/subscribers');
      const data = await response.json();
      setSubscribers(data);
    } catch (error) {
      console.error('Failed to fetch subscribers:', error);
    }
  };

  const handleSubscribe = async () => {
    if (!subscriptionEmail.trim()) return;

    setIsLoading(true);
    try {
      const response = await fetch(`/api/alerts/subscribe?email=${encodeURIComponent(subscriptionEmail)}`, {
        method: 'POST',
      });
      
      const data = await response.json();
      
      if (data.ok) {
        toast({
          title: 'Successfully subscribed',
          description: `${subscriptionEmail} will receive risk alerts`,
        });
        setSubscriptionEmail('');
        fetchSubscribers();
      } else {
        throw new Error('Subscription failed');
      }
    } catch (error) {
      toast({
        title: 'Subscription failed',
        description: 'Could not subscribe email. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatRelativeTime = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  const getRiskBadgeClass = (level: string) => {
    switch (level) {
      case 'LOW': return 'risk-low';
      case 'WATCH': return 'risk-watch';
      case 'WARN': return 'risk-warn';
      case 'EVAC': return 'risk-evac';
      default: return 'risk-low';
    }
  };

  return (
    <Card className="field-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mail className="h-5 w-5" />
          Alert Management
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Status Badge */}
        <div>
          {userEmail ? (
            <Badge className="bg-green-600 text-white">
              <Mail className="h-3 w-3 mr-1" />
              Email alerts: Signed in as {userEmail}
            </Badge>
          ) : (
            <Badge variant="secondary" className="bg-amber-100 text-amber-800">
              <AlertCircle className="h-3 w-3 mr-1" />
              Not configured — Sign in required
            </Badge>
          )}
        </div>

        {/* Subscribe Section */}
        <div className="space-y-3">
          <Label htmlFor="subscribe-email" className="text-base font-semibold">
            Subscribe to Email Alerts
          </Label>
          <div className="flex gap-2">
            <Input
              id="subscribe-email"
              type="email"
              value={subscriptionEmail}
              onChange={(e) => setSubscriptionEmail(e.target.value)}
              placeholder="team@company.com"
              className="field-input flex-1"
            />
            <Button
              onClick={handleSubscribe}
              disabled={!subscriptionEmail.trim() || isLoading}
              className="field-button px-6"
            >
              Subscribe
            </Button>
          </div>
        </div>

        {/* Subscribers List */}
        {subscribers.length > 0 && (
          <div>
            <Label className="text-sm font-semibold flex items-center gap-1 mb-2">
              <Users className="h-4 w-4" />
              Current Subscribers ({subscribers.length})
            </Label>
            <div className="bg-muted rounded-lg p-3 max-h-24 overflow-y-auto">
              {subscribers.map((email, index) => (
                <div key={index} className="text-sm text-muted-foreground">
                  {email}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Alerts */}
        <div>
          <Label className="text-base font-semibold flex items-center gap-1 mb-3">
            <Clock className="h-4 w-4" />
            Recent Alerts
          </Label>
          
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {alerts.length === 0 ? (
              <div className="text-center text-muted-foreground py-6">
                <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No alerts sent yet.</p>
                <p className="text-xs">Recent alerts will appear here.</p>
              </div>
            ) : (
              alerts.map((alert, index) => (
                <div key={index} className="border border-border rounded-lg p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge className={`risk-badge ${getRiskBadgeClass(alert.level)} text-xs`}>
                      {alert.level}
                    </Badge>
                    <div className="text-xs text-muted-foreground">
                      {formatTime(alert.ts)} ({formatRelativeTime(alert.ts)})
                    </div>
                  </div>
                  <div className="text-sm font-medium">{alert.subject}</div>
                  <div className="text-xs text-muted-foreground line-clamp-2">
                    {alert.body}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer Info */}
        <div className="text-xs text-muted-foreground pt-2 border-t">
          Alerts are sent automatically when risk levels reach WARN or EVAC
        </div>
      </CardContent>
    </Card>
  );
};

export default AlertsPanel;