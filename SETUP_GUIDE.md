# Quick Setup Guide

## 1. Environment Variables

Create `.env.local` in the root directory:

```bash
# Supabase (Required)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# App URL (Required for email redirects)
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Optional (for WhatsApp & Email notifications)
WHATSAPP_TOKEN=your_whatsapp_token
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
RESEND_API_KEY=your_resend_api_key
RESEND_FROM_EMAIL=noreply@yourdomain.com
```

## 2. Supabase Email Templates

### Update Email Confirmation Template

1. Go to Supabase Dashboard → Authentication → Email Templates
2. Select "Confirm signup" template
3. Update the confirmation URL to:
   ```
   {{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=email
   ```

### Update Password Reset Template

1. Select "Reset password" template
2. Update the reset URL to:
   ```
   {{ .SiteURL }}/reset-password?token_hash={{ .TokenHash }}&type=recovery
   ```

## 3. Database Trigger (Auto-create Profiles)

Run this SQL in Supabase SQL Editor:

```sql
-- Create trigger function to auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'name', new.email)
  );
  RETURN new;
END;
$$;

-- Create trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

## 4. Run the Application

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Open http://localhost:3000
```

## 5. Test Authentication Flow

1. **Sign Up:**
   - Go to `/signup`
   - Create an account
   - Check email for confirmation link

2. **Confirm Email:**
   - Click confirmation link in email
   - Should redirect to dashboard

3. **Login:**
   - Go to `/login`
   - Sign in with credentials
   - Should redirect to dashboard

4. **Test Protected Routes:**
   - Try accessing `/dashboard` while logged out
   - Should redirect to `/login`
   - After login, should access dashboard

5. **Password Reset:**
   - Go to `/forgot-password`
   - Enter email
   - Check email for reset link
   - Complete password reset

## 6. Available Routes

### Public Routes
- `/` - Landing page
- `/login` - Login page
- `/signup` - Signup page
- `/forgot-password` - Request password reset
- `/reset-password` - Reset password (requires token)

### Protected Routes (Require Authentication)
- `/dashboard` - Main dashboard
- `/dashboard/integrations` - Manage integrations
- `/dashboard/settings` - User settings

### API Routes
- `/api/webhook/leads` - Webhook for lead creation
- `/api/leads/[workspace_id]` - Get leads (kanban)
- `/api/workspaces` - Create workspace
- `/auth/callback` - Email confirmation handler
- `/auth/logout` - Logout handler

## 7. Troubleshooting

### Issue: "Invalid API key" when accessing dashboard
**Solution:** Make sure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set correctly.

### Issue: Email confirmation not working
**Solution:** 
1. Check email template URLs are updated correctly
2. Verify `NEXT_PUBLIC_APP_URL` matches your domain
3. Check Supabase email settings

### Issue: Profile not created on signup
**Solution:** Run the database trigger SQL (step 3) to auto-create profiles.

### Issue: Protected routes not redirecting
**Solution:** 
1. Check middleware.ts is in root directory
2. Verify middleware config matcher includes your routes
3. Clear browser cookies and try again

## 8. Next Steps

1. ✅ Authentication system is complete
2. ✅ Protected routes are working
3. ✅ All pages are implemented
4. 🔄 Customize branding/colors if needed
5. 🔄 Add OAuth providers (optional)
6. 🔄 Set up production domain
7. 🔄 Configure production email service

## Support

For issues or questions:
1. Check `IMPLEMENTATION_REPORT.md` for detailed documentation
2. Review Supabase documentation: https://supabase.com/docs
3. Check Next.js 15 docs: https://nextjs.org/docs

