#!/bin/bash

# Test Salespeople Invitation Flow
# This script tests both new user creation and invitation flows

set -e

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

BASE_URL="${BASE_URL:-http://localhost:3000}"

echo -e "${YELLOW}🧪 Testing Salespeople Invitation Flow${NC}"
echo ""

# Note: These tests require authentication
# You'll need to:
# 1. Log in and get a session cookie
# 2. Have a workspace ID
# 3. Be a workspace owner

echo -e "${YELLOW}Test 1: Create new salesperson (new user)${NC}"
echo "POST $BASE_URL/api/salespeople"
echo "Body: { name: 'Test Salesperson', email: 'newsalesperson@example.com', password: 'testpass123', whatsapp: '+919876543210' }"
echo ""
echo -e "${YELLOW}Expected:${NC}"
echo "  - Status: 201"
echo "  - Response: { success: true, salesperson: {...} }"
echo "  - User created in auth"
echo "  - Profile created"
echo "  - Workspace membership created"
echo "  - Salesperson record created"
echo ""

echo -e "${YELLOW}Test 2: Create salesperson with existing email (invitation flow)${NC}"
echo "POST $BASE_URL/api/salespeople"
echo "Body: { name: 'Existing User', email: 'existing@example.com', password: 'testpass123' }"
echo ""
echo -e "${YELLOW}Expected:${NC}"
echo "  - Status: 201"
echo "  - Response: { success: true, invitation: {...}, message: 'An invitation has been sent...' }"
echo "  - NO user account modification"
echo "  - Invitation record created in workspace_invitations"
echo "  - Email sent with invitation link"
echo "  - Salesperson record created (pending acceptance)"
echo ""

echo -e "${YELLOW}Test 3: Duplicate invitation (same email/workspace)${NC}"
echo "POST $BASE_URL/api/salespeople"
echo "Body: { name: 'Existing User', email: 'existing@example.com', password: 'testpass123' }"
echo ""
echo -e "${YELLOW}Expected:${NC}"
echo "  - Status: 409"
echo "  - Response: { error: 'An invitation has already been sent...' }"
echo ""

echo -e "${YELLOW}Test 4: Accept invitation${NC}"
echo "GET $BASE_URL/api/salespeople/invite/accept?token=<invitation_token>"
echo ""
echo -e "${YELLOW}Expected:${NC}"
echo "  - User must be authenticated"
echo "  - User email must match invitation email"
echo "  - Redirects to /dashboard on success"
echo "  - Workspace membership created"
echo "  - Invitation marked as accepted"
echo ""

echo -e "${YELLOW}Test 5: Invalid/expired invitation token${NC}"
echo "GET $BASE_URL/api/salespeople/invite/accept?token=invalid_token"
echo ""
echo -e "${YELLOW}Expected:${NC}"
echo "  - Status: Redirect to /login?error=Invalid or expired invitation"
echo ""

echo -e "${YELLOW}Test 6: Accept invitation with wrong email${NC}"
echo "GET $BASE_URL/api/salespeople/invite/accept?token=<valid_token>"
echo "User logged in with different email"
echo ""
echo -e "${YELLOW}Expected:${NC}"
echo "  - Status: Redirect to /login?error=This invitation is for a different email address"
echo ""

echo -e "${GREEN}✅ Test scenarios defined${NC}"
echo ""
echo -e "${YELLOW}To run these tests:${NC}"
echo "  1. Start the dev server: npm run dev"
echo "  2. Log in as a workspace owner"
echo "  3. Use browser DevTools or curl with session cookies"
echo "  4. Test each scenario above"
echo ""
echo -e "${YELLOW}Manual Test Checklist:${NC}"
echo "  [ ] New user creation works"
echo "  [ ] Existing user triggers invitation"
echo "  [ ] Invitation email is sent"
echo "  [ ] Duplicate invitation returns 409"
echo "  [ ] Invitation acceptance works"
echo "  [ ] Invalid token is rejected"
echo "  [ ] Wrong email is rejected"
echo "  [ ] Expired invitation is rejected"
echo "  [ ] Logging works for all paths"
echo ""

