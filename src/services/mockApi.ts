// Mock API service for development and testing
// This provides realistic responses for all the backend endpoints

interface PredictRequest {
  lat: number;
  lon: number;
  radiusKm: number;
  rain24hMm: number;
  sensorAnomaly: number;
  recentBlast: boolean;
  oldVoidsKnown: boolean;
  peopleInside: number;
}

interface PredictResponse {
  probability: number;
  tier: 'LOW' | 'WATCH' | 'WARN' | 'EVAC';
  rationale: string[];
  lat: number;
  lon: number;
  radiusKm: number;
  ring: Array<{ lat: number; lon: number; probability: number; tier: string }>;
}

// Mock data storage
let mockUser: { email: string } | null = null;
let mockSubscribers: string[] = [];
let mockAlerts: Array<{
  ts: number;
  level: 'LOW' | 'WATCH' | 'WARN' | 'EVAC';
  subject: string;
  body: string;
}> = [
  {
    ts: Date.now() - 3600000, // 1 hour ago
    level: 'WARN',
    subject: 'High Risk Alert - North Pit Area',
    body: 'Elevated rockfall risk detected due to heavy rainfall and sensor anomalies. Implement safety measures immediately.',
  },
  {
    ts: Date.now() - 7200000, // 2 hours ago
    level: 'WATCH',
    subject: 'Monitoring Alert - East Slope',
    body: 'Increased monitoring recommended due to recent blasting activity and moderate weather conditions.',
  },
];

const calculateRisk = (request: PredictRequest): PredictResponse => {
  let riskScore = 0.1; // Base risk

  // Rain factor (heavy rain increases risk)
  if (request.rain24hMm > 50) riskScore += 0.3;
  else if (request.rain24hMm > 20) riskScore += 0.15;
  else if (request.rain24hMm > 10) riskScore += 0.05;

  // Sensor anomaly factor
  riskScore += request.sensorAnomaly * 0.4;

  // Recent blasting increases risk temporarily
  if (request.recentBlast) riskScore += 0.2;

  // Known voids significantly increase risk
  if (request.oldVoidsKnown) riskScore += 0.25;

  // People exposure doesn't change probability but affects response
  const exposureMultiplier = Math.min(request.peopleInside / 50, 2);

  // Cap at 0.95 maximum probability
  const probability = Math.min(riskScore, 0.95);

  // Determine tier based on probability and exposure
  let tier: 'LOW' | 'WATCH' | 'WARN' | 'EVAC';
  const adjustedRisk = probability * exposureMultiplier;

  if (adjustedRisk >= 0.7 || probability >= 0.8) {
    tier = 'EVAC';
  } else if (adjustedRisk >= 0.4 || probability >= 0.5) {
    tier = 'WARN';
  } else if (adjustedRisk >= 0.2 || probability >= 0.3) {
    tier = 'WATCH';
  } else {
    tier = 'LOW';
  }

  // Generate rationale
  const rationale: string[] = [];
  if (request.rain24hMm > 30) {
    rationale.push(`Heavy rainfall (${request.rain24hMm}mm) increases slope instability`);
  } else if (request.rain24hMm > 10) {
    rationale.push(`Moderate rainfall (${request.rain24hMm}mm) detected`);
  } else {
    rationale.push('Minimal recent precipitation');
  }

  if (request.sensorAnomaly > 0.3) {
    rationale.push(`High sensor anomaly reading (${(request.sensorAnomaly * 100).toFixed(0)}%)`);
  } else if (request.sensorAnomaly > 0.1) {
    rationale.push(`Moderate sensor anomaly detected`);
  }

  if (request.recentBlast) {
    rationale.push('Recent blasting may have destabilized rock face');
  }

  if (request.oldVoidsKnown) {
    rationale.push('Known geological voids in area increase structural risk');
  }

  if (request.peopleInside > 50) {
    rationale.push(`High personnel exposure (${request.peopleInside} people in risk zone)`);
  } else if (request.peopleInside > 20) {
    rationale.push(`Moderate personnel exposure (${request.peopleInside} people)`);
  }

  if (rationale.length === 0) {
    rationale.push('Baseline risk assessment based on standard conditions');
  }

  // Generate ring markers around the area
  const ring = [];
  for (let i = 0; i < 3; i++) {
    const offsetLat = (Math.random() - 0.5) * 0.02;
    const offsetLon = (Math.random() - 0.5) * 0.02;
    const ringProb = probability + (Math.random() - 0.5) * 0.1;
    const clampedProb = Math.max(0.1, Math.min(0.95, ringProb));
    
    let ringTier: string;
    if (clampedProb >= 0.7) ringTier = 'EVAC';
    else if (clampedProb >= 0.4) ringTier = 'WARN';
    else if (clampedProb >= 0.2) ringTier = 'WATCH';
    else ringTier = 'LOW';

    ring.push({
      lat: request.lat + offsetLat,
      lon: request.lon + offsetLon,
      probability: clampedProb,
      tier: ringTier,
    });
  }

  return {
    probability,
    tier,
    rationale,
    lat: request.lat,
    lon: request.lon,
    radiusKm: request.radiusKm,
    ring,
  };
};

export const mockApiService = {
  // Auth endpoints
  async getAuthStatus() {
    return {
      signedIn: mockUser !== null,
      email: mockUser?.email || null,
    };
  },

  async signIn(email: string, appPassword: string) {
    // Simulate authentication delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Simple validation - any gmail address with 16-char password
    if (email.includes('@gmail.com') && appPassword.length >= 16) {
      mockUser = { email };
      return { ok: true, email };
    } else {
      return { ok: false, error: 'Invalid Gmail address or App Password format' };
    }
  },

  async signOut() {
    mockUser = null;
    return { ok: true };
  },

  // Prediction endpoint
  async predict(request: PredictRequest): Promise<PredictResponse> {
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    return calculateRisk(request);
  },

  // Alert endpoints
  async sendTestAlert() {
    const newAlert = {
      ts: Date.now(),
      level: 'WARN' as const,
      subject: 'Test Alert - System Check',
      body: 'This is a test alert to verify the email system is working correctly.',
    };
    mockAlerts.unshift(newAlert);
    return { ok: true };
  },

  async getAlerts(limit: number = 20) {
    return mockAlerts.slice(0, limit);
  },

  async subscribeEmail(email: string) {
    if (!mockSubscribers.includes(email)) {
      mockSubscribers.push(email);
    }
    return { ok: true };
  },

  async getSubscribers() {
    return mockSubscribers;
  },
};

// Development mode - intercept fetch calls to API endpoints
if (typeof window !== 'undefined') {
  const originalFetch = window.fetch;
  
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = typeof input === 'string' ? input : input.toString();
    
    // Only intercept our API calls
    if (url.startsWith('/api/')) {
      try {
        let result;
        
        if (url === '/api/auth/status') {
          result = await mockApiService.getAuthStatus();
        } else if (url === '/api/auth/signin' && init?.method === 'POST') {
          const body = JSON.parse(init.body as string);
          result = await mockApiService.signIn(body.email, body.appPassword);
        } else if (url === '/api/auth/signout' && init?.method === 'POST') {
          result = await mockApiService.signOut();
        } else if (url === '/api/predict' && init?.method === 'POST') {
          const body = JSON.parse(init.body as string);
          result = await mockApiService.predict(body);
        } else if (url === '/api/alerts/test' && init?.method === 'POST') {
          result = await mockApiService.sendTestAlert();
        } else if (url.startsWith('/api/alerts/subscribe?') && init?.method === 'POST') {
          const urlObj = new URL(url, window.location.origin);
          const email = urlObj.searchParams.get('email');
          result = await mockApiService.subscribeEmail(email!);
        } else if (url.startsWith('/api/alerts?')) {
          const urlObj = new URL(url, window.location.origin);
          const limit = parseInt(urlObj.searchParams.get('limit') || '20');
          result = await mockApiService.getAlerts(limit);
        } else if (url === '/api/alerts/subscribers') {
          result = await mockApiService.getSubscribers();
        }
        
        if (result !== undefined) {
          return new Response(JSON.stringify(result), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }
      } catch (error) {
        return new Response(JSON.stringify({ error: 'Mock API error' }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }
    
    // Fall back to original fetch for non-API calls
    return originalFetch(input, init);
  };
}