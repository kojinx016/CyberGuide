import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Calendar } from "lucide-react";

interface IncidentData {
  name: string;
  phoneNumber: string;
  description: string;
  incidentDate: string;
  amountInvolved: string;
}

interface IncidentDescriptionStepProps {
  data: IncidentData;
  onChange: (data: IncidentData) => void;
  userRole?: 'user' | 'admin' | null;
}

export function IncidentDescriptionStep({ data, onChange, userRole }: IncidentDescriptionStepProps) {
  const getThemeClass = (base: string) => {
    if (userRole === 'user') return base.replace('primary', 'blue');
    if (userRole === 'admin') return base.replace('primary', 'purple');
    return base;
  };

  return (
    <div className="animate-fade-in space-y-6">
      <Card className={`card-elevated ${userRole === 'user' ? 'bg-slate-800/40 border-blue-600/20' : userRole === 'admin' ? 'bg-slate-800/40 border-purple-600/20' : 'bg-card'}`}>
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${userRole === 'user' ? 'bg-blue-600/20' : userRole === 'admin' ? 'bg-purple-600/20' : 'bg-primary/10'}`}>
              <FileText className={`h-5 w-5 ${userRole === 'user' ? 'text-blue-400' : userRole === 'admin' ? 'text-purple-400' : 'text-primary'}`} />
            </div>
            <div>
              <CardTitle className="text-xl">Describe the Incident</CardTitle>
              <CardDescription>
                Please provide as much detail as possible about what happened
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-base font-medium">Name <span className="text-danger">*</span></Label>
              <Input
                id="name"
                placeholder="Your full name"
                value={data.name}
                onChange={(e) => onChange({ ...data, name: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="text-base font-medium">Phone Number <span className="text-danger">*</span></Label>
              <Input
                id="phone"
                type="tel"
                placeholder="e.g., 9876543210"
                value={data.phoneNumber}
                onChange={(e) => onChange({ ...data, phoneNumber: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">Digits only, include country code if applicable.</p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-base font-medium">
              What happened? <span className="text-danger">*</span>
            </Label>
            <Textarea
              id="description"
              placeholder="Describe what happened, including how you were contacted and what went wrong..."
              className="min-h-[160px] resize-none"
              value={data.description}
              onChange={(e) => onChange({ ...data, description: e.target.value })}
            />
            <div className="flex items-center justify-between">
              <p className="helper-text">
                Include details such as: how you were first contacted, what information was requested or shared, 
                and what made you realize something was wrong.
              </p>
              <span className={`text-xs font-medium ${data.description.length >= 20 ? 'text-green-600' : 'text-muted-foreground'}`}>
                {data.description.length}/20 min
              </span>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="incidentDate" className="flex items-center gap-2 text-base font-medium">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                Date of Incident
                <span className="text-xs font-normal text-muted-foreground">(Optional)</span>
              </Label>
              <Input
                id="incidentDate"
                type="date"
                value={data.incidentDate}
                onChange={(e) => onChange({ ...data, incidentDate: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount" className="flex items-center gap-2 text-base font-medium">
                <span className="text-lg">₹</span>
                Amount Involved
                <span className="text-xs font-normal text-muted-foreground">(Optional)</span>
              </Label>
              <Input
                id="amount"
                type="text"
                placeholder="e.g., Rs 500"
                value={data.amountInvolved}
                onChange={(e) => onChange({ ...data, amountInvolved: e.target.value })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className={`rounded-lg border p-4 ${userRole === 'user' ? 'border-blue-600/20 bg-blue-600/5' : userRole === 'admin' ? 'border-purple-600/20 bg-purple-600/5' : 'border-primary/20 bg-primary/5'}`}>
        <p className="text-sm text-primary">
          <strong>Tip:</strong> The more details you provide, the better we can understand and categorize 
          your incident. Take your time to recall all relevant information.
        </p>
      </div>
    </div>
  );
}
