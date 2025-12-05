#!/bin/bash

# Test API Routes for Lead Auto-Router
# Make sure to set your environment variables first

BASE_URL="${NEXT_PUBLIC_APP_URL:-http://localhost:3000}"
API_KEY="${TEST_API_KEY:-your-api-key-here}"
WORKSPACE_ID="${TEST_WORKSPACE_ID:-your-workspace-id-here}"

echo "🧪 Testing Lead Auto-Router API Routes"
echo "======================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test 1: Webhook Lead Creation
echo -e "${YELLOW}Test 1: Create Lead via Webhook${NC}"
echo "POST $BASE_URL/api/webhook/leads"
echo ""

curl -X POST "$BASE_URL/api/webhook/leads" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -H "x-api-key: $API_KEY" \
  -d "name=John Doe" \
  -d "phone=+1234567890" \
  -d "email=john@example.com" \
  -d "source=web" \
  -d "campaign=summer2024" \
  -w "\n\nHTTP Status: %{http_code}\n" \
  -s | jq '.' || echo "Response received (jq not installed)"

echo ""
echo "---"
echo ""

# Test 2: Get Leads (Kanban Data)
echo -e "${YELLOW}Test 2: Get Leads (Kanban)${NC}"
echo "GET $BASE_URL/api/leads/$WORKSPACE_ID?page=1&limit=20"
echo ""

curl -X GET "$BASE_URL/api/leads/$WORKSPACE_ID?page=1&limit=20" \
  -H "Content-Type: application/json" \
  -w "\n\nHTTP Status: %{http_code}\n" \
  -s | jq '.' || echo "Response received (jq not installed)"

echo ""
echo "---"
echo ""

# Test 3: Create Workspace
echo -e "${YELLOW}Test 3: Create Workspace${NC}"
echo "POST $BASE_URL/api/workspaces"
echo ""

curl -X POST "$BASE_URL/api/workspaces" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Workspace",
    "owner_id": "00000000-0000-0000-0000-000000000000",
    "salesperson_name": "John Sales",
    "salesperson_email": "john@example.com",
    "salesperson_whatsapp": "+1234567890"
  }' \
  -w "\n\nHTTP Status: %{http_code}\n" \
  -s | jq '.' || echo "Response received (jq not installed)"

echo ""
echo "======================================"
echo -e "${GREEN}Tests completed!${NC}"
echo ""
echo "Note: Update API_KEY and WORKSPACE_ID in this script or set as environment variables"

