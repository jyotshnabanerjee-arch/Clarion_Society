# Founder onboarding

This checklist is for the project owner. Do not share database credentials or service-role keys with members.

## 1. Configure Supabase Auth redirects

In Supabase → Authentication → URL Configuration:

- Set the Site URL to `https://jyotshnabanerjee-arch.github.io/Clarion_Society/`.
- Add that exact URL to the Redirect URLs allow-list.
- Add `http://localhost:5173/` for local development.

The website uses the same base URL for email confirmation and password recovery redirects.

## 2. Register the three founders

Each founder should create an account through the Clarion website using their own email address and complete email confirmation. Do not use signup metadata, a public form, or GitHub collaborator status to grant founder privileges.

Current project status: three Auth users are registered and email-confirmed, and all three corresponding profiles currently have the founder role. No founder account is created by this repository; each founder registered independently through the website.

## 3. Promote exactly the three founder accounts

For a fresh setup or an approved founder replacement only, the project owner can run the following in Supabase SQL Editor. Replace the three example addresses with the exact email addresses used for the founder accounts. The block refuses to run unless it finds exactly three registered profiles. The current project already has its three founder roles assigned; do not rerun this block with the example addresses.

```sql
DO $$
DECLARE
  founder_emails text[] := ARRAY[
    'founder1@example.com',
    'founder2@example.com',
    'founder3@example.com'
  ];
  matched_profiles integer;
BEGIN
  SELECT count(*)
  INTO matched_profiles
  FROM auth.users u
  JOIN public.profiles p ON p.id = u.id
  WHERE lower(u.email) = ANY (
    SELECT lower(email_value) FROM unnest(founder_emails) AS email_list(email_value)
  );

  IF matched_profiles <> 3 THEN
    RAISE EXCEPTION 'Expected exactly three registered founder profiles; found %.', matched_profiles;
  END IF;

  UPDATE public.profiles p
  SET role = 'founder'
  FROM auth.users u
  WHERE p.id = u.id
    AND lower(u.email) = ANY (
      SELECT lower(email) FROM unnest(founder_emails) AS email
    );
END
$$;

SELECT u.email, p.role
FROM auth.users u
JOIN public.profiles p ON p.id = u.id
WHERE p.role = 'founder'
ORDER BY u.email;
```

Do not run this before replacing the example addresses. Do not promote additional accounts as founders.

## 4. Test access before uploading content

- Confirm all three founders can sign in and see the Founder Dashboard.
- Confirm an ordinary member cannot open founder-only administration pages or publish content.
- Confirm all three founders can approve the same current article, Moot Court exercise and Library file version.
- Confirm edits invalidate earlier approvals.
- Confirm a Library approval is rejected until that founder has opened the exact current file version and completed the manual-review attestation.

## 5. Email delivery

The application uses Supabase Auth for confirmation and password recovery. Production SMTP is not configured. Supabase's default email service may have low limits; arrange an approved sender configuration before relying on high-volume email. The site does not send contact-form messages by email yet; founders can review them in the private administration inbox.
