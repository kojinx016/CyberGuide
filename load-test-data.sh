#!/bin/bash
echo "🚀 Loading test data..."
curl -X POST http://localhost:5000/api/incidents/seed/generate \
  -H "Content-Type: application/json" \
  -d '{}' 2>/dev/null | json_pp

echo ""
echo "✅ Test data loaded!"
echo "📊 Open http://localhost:5174/admin to view incidents"
