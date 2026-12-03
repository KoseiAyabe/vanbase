# vanbase

## Supabase Auth (Email OTP) Setup

### Environment Variables

Add the following server-side environment variable:

```
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

The existing public variables are still required:

```
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### Database Migration

Apply the SQL migration in `supabase/migrations/20250101000000_create_auth_otp_locks.sql` to create the OTP lock table and helper function.

### Supabase Dashboard Settings

- **Authentication → URL Configuration**
  - Set Site URL to your app URL (e.g. `http://localhost:3000` in development).
  - Add redirect URLs for your environments (e.g. `http://localhost:3000/login` and production domain).
- **Authentication → Email Templates**
  - Default templates are fine for now; OTP emails can be customized later.
- **Authentication → Settings**
  - Set the Email OTP expiry time to 10 minutes to match the app configuration.
