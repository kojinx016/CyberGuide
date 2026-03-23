import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Filter } from "lucide-react";

interface AdminFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  crimeTypeFilter: string;
  onCrimeTypeChange: (value: string) => void;
  riskLevelFilter: string;
  onRiskLevelChange: (value: string) => void;
}

export function AdminFilters({
  searchQuery,
  onSearchChange,
  crimeTypeFilter,
  onCrimeTypeChange,
  riskLevelFilter,
  onRiskLevelChange,
}: AdminFiltersProps) {
  return (
    <div className="card-elevated mb-6 p-4">
      <div className="mb-4 flex items-center gap-2">
        <Filter className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm font-medium">Filters</span>
      </div>
      
      <div className="grid gap-4 md:grid-cols-3">
        {/* Search */}
        <div className="space-y-2">
          <Label htmlFor="search" className="text-xs text-muted-foreground">
            Search
          </Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="search"
              placeholder="Search by ID or keyword..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        {/* Crime Type Filter */}
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Crime Type</Label>
          <Select value={crimeTypeFilter} onValueChange={onCrimeTypeChange}>
            <SelectTrigger className="bg-background">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent className="bg-popover">
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="phishing">Phishing Scam</SelectItem>
              <SelectItem value="ransomware">Ransomware Attack</SelectItem>
              <SelectItem value="fraud">Online Fraud</SelectItem>
              <SelectItem value="identity">Identity Theft</SelectItem>
              <SelectItem value="harassment">Cyber Harassment</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Risk Level Filter */}
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Risk Level</Label>
          <Select value={riskLevelFilter} onValueChange={onRiskLevelChange}>
            <SelectTrigger className="bg-background">
              <SelectValue placeholder="All Levels" />
            </SelectTrigger>
            <SelectContent className="bg-popover">
              <SelectItem value="all">All Levels</SelectItem>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
