import React from "react";
import { UserFlow } from "@/components/UserFlow";

const ReportIncident: React.FC = () => {
  return (
    <div className="p-4 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 min-h-screen">
      <h1 className="text-2xl font-bold mb-4 text-white">Report an Incident</h1>
      <UserFlow mode="user-report" />
    </div>
  );
};

export default ReportIncident;