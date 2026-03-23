import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { CheckCircle2, AlertCircle, Eye, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Complaint {
  id: string;
  crimeType: string;
  riskLevel: "low" | "medium" | "high";
  evidenceComplete: boolean;
  submissionDate: string;
  riskScore?: number;
  submitterName?: string;
  submitterPhone?: string;
  submitterLocation?: string;
  description?: string;
  amountInvolved?: number;
  evidenceDetails?: string;
  incidentDate?: string;
  assessmentDetails?: string;
  preventionMeasures?: string;
  [key: string]: any;
}

interface AdminTableProps {
  complaints: Complaint[];
  onViewClick?: (complaint: Complaint) => void;
  onDeleteClick?: (complaintId: string) => void;
}

export function AdminTable({ complaints, onViewClick, onDeleteClick }: AdminTableProps) {
  const riskStyles = {
    low: "risk-badge-low",
    medium: "risk-badge-medium",
    high: "risk-badge-high",
  };

  return (
    <div className="card-elevated overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            <TableHead className="font-semibold">Incident ID</TableHead>
            <TableHead className="font-semibold">Crime Type</TableHead>
            <TableHead className="font-semibold">Risk Level</TableHead>
            <TableHead className="font-semibold">Risk Score</TableHead>
            <TableHead className="font-semibold">Evidence Status</TableHead>
            <TableHead className="font-semibold">Submission Date</TableHead>
            <TableHead className="text-right font-semibold">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {complaints.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                No complaints found matching your criteria.
              </TableCell>
            </TableRow>
          ) : (
            complaints.map((complaint) => (
              <TableRow key={complaint.id} className="group">
                <TableCell className="font-mono text-sm font-medium">
                  {complaint.id}
                </TableCell>
                <TableCell>{complaint.crimeType}</TableCell>
                <TableCell>
                  <Badge className={cn("capitalize", riskStyles[complaint.riskLevel])}>
                    {complaint.riskLevel}
                  </Badge>
                </TableCell>
                <TableCell className="font-medium">
                  {complaint.riskScore !== undefined ? `${complaint.riskScore}/100` : 'N/A'}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {complaint.evidenceComplete ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-success" />
                        <span className="text-sm text-success">Complete</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="h-4 w-4 text-warning" />
                        <span className="text-sm text-warning">Incomplete</span>
                      </>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {new Date(complaint.submissionDate).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => onViewClick?.(complaint)}
                      className="opacity-0 transition-opacity group-hover:opacity-100"
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => {
                        if (confirm(`Are you sure you want to delete ${complaint.id}? This action cannot be undone.`)) {
                          onDeleteClick?.(complaint.id);
                        }
                      }}
                      className="opacity-0 transition-opacity group-hover:opacity-100 text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
