#!/bin/bash

# Test script for Lead Router Webhook API
# Usage: ./test-webhook.sh [api-key]

set -e

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Get API key from argument or use default
API_KEY=${1:-"lf_675kk2e14et3ofn5k0t4qi"}

echo -e "${YELLOW}Testing Lead Router Webhook API${NC}"
echo -e "API Key: ${API_KEY}"
echo ""

# Test 1: Valid lead creation
echo -e "${YELLOW}Test 1: Creating a new lead...${NC}"
RESPONSE=$(curl -s -X POST http://localhost:3000/api/webhook/leads \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -H "api-key: ${API_KEY}" \
  -d "name=Test Lead $(date +%s)&phone=919876543210&email=test@example.com&source=web&campaign=test-campaign")

if echo "$RESPONSE" | grep -q '"success":true'; then
  echo -e "${GREEN}✓ Lead created successfully${NC}"
  echo "$RESPONSE" | python3 -m json.tool 2>/dev/null || echo "$RESPONSE"
else
  echo -e "${RED}✗ Failed to create lead${NC}"
  echo "$RESPONSE"
  exit 1
fi

echo ""

# Test 2: Missing API key
echo -e "${YELLOW}Test 2: Testing without API key (should fail)...${NC}"
RESPONSE=$(curl -s -X POST http://localhost:3000/api/webhook/leads \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "name=Test Lead&phone=919876543210")

if echo "$RESPONSE" | grep -q "API key is required"; then
  echo -e "${GREEN}✓ Correctly rejected request without API key${NC}"
else
  echo -e "${RED}✗ Should have rejected request without API key${NC}"
  echo "$RESPONSE"
fi

echo ""

# Test 3: Invalid API key
echo -e "${YELLOW}Test 3: Testing with invalid API key (should fail)...${NC}"
RESPONSE=$(curl -s -X POST http://localhost:3000/api/webhook/leads \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -H "api-key: invalid-key-12345" \
  -d "name=Test Lead&phone=919876543210")

if echo "$RESPONSE" | grep -q "Invalid API key"; then
  echo -e "${GREEN}✓ Correctly rejected invalid API key${NC}"
else
  echo -e "${RED}✗ Should have rejected invalid API key${NC}"
  echo "$RESPONSE"
fi

echo ""

# Test 4: Missing required fields
echo -e "${YELLOW}Test 4: Testing with missing required fields (should fail)...${NC}"
RESPONSE=$(curl -s -X POST http://localhost:3000/api/webhook/leads \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -H "api-key: ${API_KEY}" \
  -d "name=Test Lead")

if echo "$RESPONSE" | grep -q "Validation failed\|required"; then
  echo -e "${GREEN}✓ Correctly rejected request with missing fields${NC}"
else
  echo -e "${RED}✗ Should have rejected request with missing fields${NC}"
  echo "$RESPONSE"
fi

echo ""
echo -e "${GREEN}All tests completed!${NC}"
echo ""
echo -e "${YELLOW}Note: Check your email (ishansingh687@gmail.com) for the lead notification email.${NC}"

