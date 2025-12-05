#!/bin/bash

# Test Email Notification Script
# This script tests if email notifications are working

set -e

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

API_KEY="lf_675kk2e14et3ofn5k0t4qi"
TIMESTAMP=$(date +%H:%M:%S)

echo -e "${YELLOW}🧪 Testing Email Notification System${NC}"
echo ""
echo "API Key: ${API_KEY}"
echo "Timestamp: ${TIMESTAMP}"
echo ""

echo -e "${YELLOW}Step 1: Creating test lead...${NC}"
RESPONSE=$(curl -s -X POST http://localhost:3000/api/webhook/leads \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -H "api-key: ${API_KEY}" \
  -d "name=Email Test Lead ${TIMESTAMP}&phone=919876543210&email=testlead@example.com&source=web&campaign=email-test")

if echo "$RESPONSE" | grep -q '"success":true'; then
  echo -e "${GREEN}✓ Lead created successfully${NC}"
  LEAD_ID=$(echo "$RESPONSE" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
  echo "Lead ID: ${LEAD_ID}"
else
  echo -e "${RED}✗ Failed to create lead${NC}"
  echo "$RESPONSE"
  exit 1
fi

echo ""
echo -e "${YELLOW}Step 2: Checking email configuration...${NC}"

# Check if RESEND_API_KEY is set
if grep -q "RESEND_API_KEY" .env.local 2>/dev/null; then
  echo -e "${GREEN}✓ RESEND_API_KEY found in .env.local${NC}"
else
  echo -e "${RED}✗ RESEND_API_KEY not found in .env.local${NC}"
fi

# Check salesperson email
echo ""
echo -e "${YELLOW}Step 3: Email will be sent to:${NC}"
echo "  📧 ishansingh687@gmail.com"
echo ""

echo -e "${YELLOW}Step 4: Check your server console for:${NC}"
echo "  - 'Email sent successfully: {email_id}' (Success)"
echo "  - 'Resend API error: ...' (Error)"
echo ""

echo -e "${YELLOW}Step 5: Check your email inbox:${NC}"
echo "  📬 ishansingh687@gmail.com"
echo "  📁 Check spam/junk folder if not in inbox"
echo ""

echo -e "${YELLOW}Step 6: Verify in Resend Dashboard:${NC}"
echo "  🔗 https://resend.com/emails"
echo "  Look for emails sent from: onboarding@resend.dev"
echo ""

echo -e "${GREEN}✅ Test completed!${NC}"
echo ""
echo "If you don't see the email:"
echo "  1. Check server console logs for errors"
echo "  2. Verify RESEND_API_KEY is correct"
echo "  3. Check Resend dashboard for delivery status"
echo "  4. Verify email address: ishansingh687@gmail.com"

