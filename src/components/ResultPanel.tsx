import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, AlertTriangle, AlertOctagon, Siren } from 'lucide-react';

interface RiskResult {
  probability: number;
  tier: 'LOW' | 'WATCH' | 'WARN' | 'EVAC';
  rationale: string[];
  lat: number;
  lon: number;
  radiusKm: number;
}

interface ResultPanelProps {
  result: RiskResult | null;
  isLoading: boolean;
}

const getRiskIcon = (tier: string) => {
  switch (tier) {
    case 'LOW': return <CheckCircle className="h-5 w-5" />;
    case 'WATCH': return <AlertTriangle className="h-5 w-5" />;
    case 'WARN': return <AlertOctagon className="h-5 w-5" />;
    case 'EVAC': return <Siren className="h-5 w-5" />;
    default: return <AlertTriangle className="h-5 w-5" />;
  }
};

const getRiskBadgeClass = (tier: string) => {
  switch (tier) {
    case 'LOW': return 'risk-low';
    case 'WATCH': return 'risk-watch';
    case 'WARN': return 'risk-warn';
    case 'EVAC': return 'risk-evac';
    default: return 'risk-low';
  }
};

const getActionText = (tier: string) => {
  switch (tier) {
    case 'EVAC':
      return [
        'IMMEDIATE ACTION REQUIRED:',
        '• Stop all work operations immediately',
        '• Evacuate all personnel from danger zone',
        '• Barricade haul roads and access points',
        '• Deploy visual inspection team with full PPE',
        '• Notify control room and emergency services',
        '• Establish safety perimeter'
      ];
    case 'WARN':
      return [
        'HIGH RISK - TAKE PRECAUTIONS:',
        '• Slow or limit haul road movement',
        '• Deploy safety spotters at critical points',
        '• Check and clear drainage systems',
        '• Prepare emergency barricades',
        '• Keep explosives operations on hold',
        '• Increase monitoring frequency'
      ];
    case 'WATCH':
      return [
        'ELEVATED RISK - INCREASE VIGILANCE:',
        '• Increase monitoring frequency',
        '• Inspect benches and slopes',
        '• Test siren and PA system readiness',
        '• Brief crews on evacuation procedures',
        '• Monitor weather conditions closely'
      ];
    case 'LOW':
    default:
      return [
        'NORMAL OPERATIONS:',
        '• Continue routine monitoring',
        '• Maintain standard safety protocols',
        '• Regular equipment checks',
        '• Standard crew briefings'
      ];
  }
};

const ResultPanel = ({ result, isLoading }: ResultPanelProps) => {
  if (isLoading) {
    return (
      <Card className="field-card">
        <CardHeader>
          <CardTitle>Risk Assessment</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="animate-pulse">
            <div className="h-8 bg-muted rounded mb-4"></div>
            <div className="h-6 bg-muted rounded mb-2"></div>
            <div className="h-6 bg-muted rounded mb-2"></div>
            <div className="h-6 bg-muted rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!result) {
    return (
      <Card className="field-card">
        <CardHeader>
          <CardTitle>Risk Assessment</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-muted-foreground py-8">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Click "Predict Risk" to analyze current conditions</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const actions = getActionText(result.tier);

  return (
    <Card className="field-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {getRiskIcon(result.tier)}
          Risk Assessment Result
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Probability */}
        <div className="text-center">
          <div className="text-3xl font-bold text-foreground mb-2">
            {Math.round(result.probability * 100)}%
          </div>
          <Badge className={`risk-badge ${getRiskBadgeClass(result.tier)} text-lg px-4 py-2`}>
            {result.tier}
          </Badge>
        </div>

        {/* Rationale */}
        <div>
          <h4 className="font-semibold mb-2">Analysis:</h4>
          <ul className="list-disc list-inside space-y-1 text-sm">
            {result.rationale.map((reason, index) => (
              <li key={index} className="text-muted-foreground">
                {reason}
              </li>
            ))}
          </ul>
        </div>

        {/* Actions */}
        <div>
          <h4 className="font-semibold mb-3">Recommended Actions:</h4>
          <div className="space-y-2">
            {actions.map((action, index) => (
              <div 
                key={index} 
                className={`text-sm ${index === 0 ? 'font-bold text-foreground' : 'text-muted-foreground pl-2'}`}
              >
                {action}
              </div>
            ))}
          </div>
        </div>

        {/* Assessment Details */}
        <div className="pt-4 border-t text-xs text-muted-foreground">
          <div>Location: {result.lat.toFixed(4)}, {result.lon.toFixed(4)}</div>
          <div>Radius: {result.radiusKm} km</div>
          <div>Assessment time: {new Date().toLocaleTimeString()}</div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ResultPanel;