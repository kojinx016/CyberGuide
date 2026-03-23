import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";

interface AnalyticsData {
  crimeTypeDistribution: { name: string; value: number }[];
  riskLevelDistribution: { name: string; value: number }[];
}

interface AdminAnalyticsProps {
  data: AnalyticsData;
}

const CRIME_COLORS = [
  "hsl(215, 50%, 45%)",
  "hsl(215, 50%, 55%)",
  "hsl(215, 50%, 65%)",
  "hsl(215, 50%, 75%)",
  "hsl(215, 50%, 85%)",
];

const RISK_COLORS = {
  Low: "hsl(152, 45%, 45%)",
  Medium: "hsl(38, 70%, 50%)",
  High: "hsl(0, 55%, 50%)",
};

export function AdminAnalytics({ data }: AdminAnalyticsProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Crime Type Distribution */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle className="text-lg">Crime Type Distribution</CardTitle>
          <CardDescription>Breakdown of reported incident types</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.crimeTypeDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {data.crimeTypeDistribution.map((_, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={CRIME_COLORS[index % CRIME_COLORS.length]} 
                    />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Legend 
                  verticalAlign="bottom"
                  height={36}
                  formatter={(value) => <span className="text-sm text-foreground">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Risk Level Distribution */}
      <Card className="card-elevated">
        <CardHeader>
          <CardTitle className="text-lg">Risk Level Distribution</CardTitle>
          <CardDescription>Severity breakdown across all reports</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.riskLevelDistribution} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis 
                  type="category" 
                  dataKey="name" 
                  stroke="hsl(var(--muted-foreground))" 
                  fontSize={12}
                  width={80}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Bar 
                  dataKey="value" 
                  radius={[0, 4, 4, 0]}
                >
                  {data.riskLevelDistribution.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={RISK_COLORS[entry.name as keyof typeof RISK_COLORS]} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
