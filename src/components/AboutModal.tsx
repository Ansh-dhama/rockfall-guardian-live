import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AboutModal = ({ isOpen, onClose }: AboutModalProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">About Rockfall Innovators</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-destructive mb-2">The Problem</h3>
            <p className="text-muted-foreground">
              Mines and mountain roads face sudden rockfalls that threaten worker safety and operations. 
              Critical decisions to halt operations or evacuate personnel are often made too late or 
              inconsistently, leading to unnecessary risks and costly delays.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-primary mb-2">Our Solution</h3>
            <p className="text-muted-foreground mb-3">
              Rockfall Innovators is a rapid 60-second risk assessment tool that combines multiple 
              critical factors to produce actionable safety recommendations:
            </p>
            <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
              <li>Real-time location and geographical data</li>
              <li>Recent precipitation levels (automatically fetched)</li>
              <li>Sensor anomaly readings from monitoring equipment</li>
              <li>Recent blasting activity information</li>
              <li>Known geological hazards and void locations</li>
              <li>Personnel exposure assessment</li>
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-accent mb-2">Risk Tier System</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="border border-green-200 rounded-lg p-3">
                <div className="font-bold text-green-700">LOW</div>
                <div className="text-sm text-muted-foreground">Normal operations continue</div>
              </div>
              <div className="border border-yellow-200 rounded-lg p-3">
                <div className="font-bold text-yellow-700">WATCH</div>
                <div className="text-sm text-muted-foreground">Increased monitoring</div>
              </div>
              <div className="border border-orange-200 rounded-lg p-3">
                <div className="font-bold text-orange-700">WARN</div>
                <div className="text-sm text-muted-foreground">Implement safety measures</div>
              </div>
              <div className="border border-red-200 rounded-lg p-3">
                <div className="font-bold text-red-700">EVAC</div>
                <div className="text-sm text-muted-foreground">Immediate evacuation required</div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-secondary-foreground mb-2">Key Features</h3>
            <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-4">
              <li>Instant email alerts to safety teams</li>
              <li>GPS-based location targeting</li>
              <li>Automated weather data integration</li>
              <li>Clear, actionable safety recommendations</li>
              <li>Mobile-optimized for field use</li>
              <li>High-contrast design for outdoor visibility</li>
            </ul>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <p className="text-sm font-medium text-amber-800">
              <strong>Important Notice:</strong> This is a prototype system and should not be used as the 
              sole basis for safety decisions. Always follow established safety protocols and consult 
              with qualified safety professionals.
            </p>
          </div>

          <div className="flex justify-end">
            <Button onClick={onClose} className="field-button">
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AboutModal;