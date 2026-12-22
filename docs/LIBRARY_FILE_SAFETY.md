# Clarion Library — Private Upload and Manual Review Process

## Upload handling

- The `clarion-library` Storage bucket is private.
- Only authenticated Clarion editors and founders can submit files through the `library-upload` Edge Function.
- The server checks the user's current database role, enforces a 20 MB file limit, checks the filename and allowed extension, and validates file bytes against the selected format.
- The request body is size-limited while it is being read; browser-supplied MIME metadata is not treated as proof of file type.
- New uploads are stored as private drafts. They are not available to public visitors.

## Three-founder review

For each exact Library file version:

1. A founder opens the private file using the short-lived signed link.
2. The founder confirms that they have manually reviewed the file and its source for suitability.
3. The founder records an approval or requests changes.
4. All three founder accounts must approve and attest to manual review of the current version before publication.
5. Editing the resource or replacing its file creates a new content version and invalidates approvals for the older version.

The database rejects an approval that does not include the manual-review attestation. The review control is tied to the resource ID and content version, so a new version must be opened and reviewed again.

## Important limitation

This is a **manual quarantine and editorial-review process, not antivirus or malware scanning**. File signatures and structure checks do not prove that a document is safe. Do not upload files from unknown or untrusted sources. Prefer trusted source documents and PDF or plain-text formats where practical. If a file looks unexpected or cannot be verified, do not publish it.

## Cleanup

If a catalogue record is deleted but Storage cleanup fails, the dashboard reports that the stored object may need administrator cleanup. An orphan-reconciliation workflow remains a follow-up task. No user should be told that a file is malware-free based only on these checks.
