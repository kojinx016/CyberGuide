import { useState, useMemo, useEffect } from "react";
import { AdminFilters } from "./AdminFilters";
import { AdminTable } from "./AdminTable";
import { AdminAnalytics } from "./AdminAnalytics";
import { IncidentDetailModal } from "./IncidentDetailModal";
import { Shield, FileText, AlertTriangle, CheckCircle2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

interface AdminComplaint {
  id: string;
  incidentId: number;
  crimeType: string;
  riskLevel: "low" | "medium" | "high";
  evidenceComplete: boolean;
  submissionDate: string;
  riskScore: number;
  classificationConfidence?: number;
  submitterName?: string;
  submitterPhone?: string;
  submitterLocation?: string;
  description?: string;
  amountInvolved?: number;
  evidenceDetails?: string;
  incidentDate?: string;
  assessmentDetails?: string;
  preventionMeasures?: string;
}

export function AdminDashboard() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [crimeTypeFilter, setCrimeTypeFilter] = useState("all");
  const [riskLevelFilter, setRiskLevelFilter] = useState("all");
  const [complaints, setComplaints] = useState<AdminComplaint[]>([]);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch incidents from API
  useEffect(() => {
    const fetchIncidents = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch('/api/incidents');
        if (res.ok) {
          const incidents = await res.json();
          const formatted = Array.isArray(incidents)
            ? incidents.map((incident: any) => {
                const crimeType = String(incident.crime_type || incident.attack_type || 'Unknown Attack').trim() || 'Unknown Attack';
                const riskLevel = String(incident.final_risk_level || incident.risk_level || 'Medium').toLowerCase();
                const submissionDate = incident.createdAt || incident.incident_date || new Date().toISOString();
                const evidenceComplete = incident.evidence_status === 'complete' || Boolean(incident.evidence_present);

                return {
                  id: `CYB-${incident.incident_id}`,
                  incidentId: Number(incident.incident_id),
                  crimeType,
                  riskLevel: (riskLevel === 'high' || riskLevel === 'low' ? riskLevel : 'medium') as 'low' | 'medium' | 'high',
                  evidenceComplete,
                  submissionDate,
                  riskScore: Number(incident.final_risk_score ?? incident.risk_score ?? 0),
                  classificationConfidence: Number(incident.classification_confidence ?? 0),
                  submitterName: incident.name || incident.submitter_name || 'Anonymous',
                  submitterPhone: incident.phone_number || incident.submitter_phone || undefined,
                  submitterLocation: incident.location || incident.submitter_location || undefined,
                  description: incident.description || incident.incident_description || undefined,
                  amountInvolved: incident.amount_involved || undefined,
                  evidenceDetails: incident.image_summary || incident.evidence_summary || undefined,
                  incidentDate: incident.incident_date || undefined,
                  assessmentDetails: incident.assessment_details || undefined,
                  preventionMeasures: incident.prevention_measures || undefined,
                };
              })
            : [];

          console.log('✅ Fetched and formatted incidents:', formatted.length, 'incidents');
          setComplaints(formatted);
        } else {
          console.error('Failed to fetch incidents: HTTP', res.status);
          setError(`Failed to fetch incidents: HTTP ${res.status}`);
        }
      } catch (err) {
        console.error('Failed to fetch incidents:', err);
        setError('Failed to fetch incidents from the server');
      } finally {
        setLoading(false);
      }
    };
    fetchIncidents();
  }, []);

  const crimeTypeOptions = useMemo(() => {
    return Array.from(new Set(complaints.map((complaint) => complaint.crimeType))).sort((left, right) => left.localeCompare(right));
  }, [complaints]);

  const filteredComplaints = useMemo(() => {
    return complaints.filter((complaint) => {
      const matchesSearch = 
        complaint.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        complaint.crimeType.toLowerCase().includes(searchQuery.toLowerCase()) ||
        String(complaint.submitterName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        String(complaint.description || '').toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCrimeType = 
        crimeTypeFilter === "all" || 
        complaint.crimeType === crimeTypeFilter;
      
      const matchesRiskLevel = 
        riskLevelFilter === "all" || 
        complaint.riskLevel === riskLevelFilter;

      return matchesSearch && matchesCrimeType && matchesRiskLevel;
    });
  }, [searchQuery, crimeTypeFilter, riskLevelFilter, complaints]);

  // Calculate analytics data
  const analyticsData = useMemo(() => {
    const crimeTypeCounts: Record<string, number> = {};
    const riskLevelCounts: Record<string, number> = { High: 0, Medium: 0, Low: 0 };

    complaints.forEach((complaint) => {
      crimeTypeCounts[complaint.crimeType] = (crimeTypeCounts[complaint.crimeType] || 0) + 1;
      const riskKey = complaint.riskLevel.charAt(0).toUpperCase() + complaint.riskLevel.slice(1);
      riskLevelCounts[riskKey]++;
    });

    // Maintain order: High -> Medium -> Low
    const riskLevelDistribution = [
      { name: 'High', value: riskLevelCounts.High },
      { name: 'Medium', value: riskLevelCounts.Medium },
      { name: 'Low', value: riskLevelCounts.Low },
    ];

    return {
      crimeTypeDistribution: Object.entries(crimeTypeCounts).map(([name, value]) => ({ name, value })),
      riskLevelDistribution: riskLevelDistribution,
    };
  }, [complaints]);

  // Stats
  const stats = useMemo(() => {
    const total = complaints.length;
    const highRisk = complaints.filter((c) => c.riskLevel === "high").length;
    const complete = complaints.filter((c) => c.evidenceComplete).length;
    const avgRiskScore = total > 0 
      ? (complaints.reduce((sum, c) => sum + (c.riskScore || 0), 0) / total).toFixed(1)
      : '0.0';

    return { total, highRisk, complete, avgRiskScore };
  }, [complaints]);

  // Handle View button click
  const handleViewIncident = (complaint: any) => {
    setSelectedIncident(complaint);
    setDetailModalOpen(true);
  };

  // Handle Delete button click
  const handleDeleteIncident = async (complaintId: string) => {
    try {
      // Extract incident_id from complaint ID (e.g., "CYB-1" -> "1")
      const incidentId = complaintId.replace('CYB-', '');
      
      const res = await fetch(`/api/incidents/${incidentId}`, {
        method: 'DELETE',
      });
      
      if (res.ok) {
        // Remove from local state
        setComplaints(complaints.filter(c => c.id !== complaintId));
        console.log(`✅ Incident ${complaintId} deleted successfully`);
      } else {
        console.error('Failed to delete incident: HTTP', res.status);
        alert('Failed to delete incident. Please try again.');
      }
    } catch (err) {
      console.error('Error deleting incident:', err);
      alert('Error deleting incident. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <Shield className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-semibold">CyberGuide</h1>
              <p className="text-xs text-muted-foreground">Admin Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => navigate("/", { state: { skipIntro: true } })}
              className="gap-2 border-purple-600/50 text-purple-400 hover:bg-purple-600/10"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {error && (
          <div className="mb-6 rounded-lg border border-red-600/30 bg-red-600/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Stats Cards */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="card-elevated flex items-center gap-4 p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{loading ? '...' : stats.total}</p>
              <p className="text-sm text-muted-foreground">Total Reports</p>
            </div>
          </div>

          <div className="card-elevated flex items-center gap-4 p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-danger/10">
              <AlertTriangle className="h-6 w-6 text-danger" />
            </div>
            <div>
              <p className="text-2xl font-bold">{loading ? '...' : stats.highRisk}</p>
              <p className="text-sm text-muted-foreground">High Risk Cases</p>
            </div>
          </div>

          <div className="card-elevated flex items-center gap-4 p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-success/10">
              <CheckCircle2 className="h-6 w-6 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold">{loading ? '...' : stats.complete}</p>
              <p className="text-sm text-muted-foreground">Complete Evidence</p>
            </div>
          </div>

          <div className="card-elevated flex items-center gap-4 p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-warning/10">
              <Shield className="h-6 w-6 text-warning" />
            </div>
            <div>
              <p className="text-2xl font-bold">{loading ? '...' : `${stats.avgRiskScore}/100`}</p>
              <p className="text-sm text-muted-foreground">Avg Risk Score</p>
            </div>
          </div>
        </div>

        {/* Analytics Section */}
        <section className="mb-8">
          <h2 className="section-header">Analytics Overview</h2>
          <AdminAnalytics data={analyticsData} />
        </section>

        {/* Complaints Table */}
        <section>
          <h2 className="section-header">Submitted Reports</h2>
          <AdminFilters
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            crimeTypeFilter={crimeTypeFilter}
            onCrimeTypeChange={setCrimeTypeFilter}
            riskLevelFilter={riskLevelFilter}
            onRiskLevelChange={setRiskLevelFilter}
            crimeTypeOptions={crimeTypeOptions}
          />
          <AdminTable complaints={filteredComplaints} onViewClick={handleViewIncident} onDeleteClick={handleDeleteIncident} />
        </section>

        {/* Incident Detail Modal */}
        <IncidentDetailModal 
          open={detailModalOpen} 
          onOpenChange={setDetailModalOpen}
          incident={selectedIncident}
        />
      </main>
    </div>
  );
}
