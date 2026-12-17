# Production release and recovery

The public document directory is `\\KStore\web\site\garage`. Keep operational files, Git metadata, handover records and backups outside the document directory. Leave the existing Apache container and its configuration unchanged.

## Prepare

1. Review the working tree and remote branches. Preserve unrelated local changes.
2. Run `npm run build` and `npm test`. Review the homepage, AI Workshop and marketplace in a local browser, including keyboard navigation and comparison selection.
3. Merge the approved development commit into `main` and push. Verify the remote commit ID.
4. From the release commit, run `node scripts/stage-release.mjs`. This creates a new `build/release-public` directory and a SHA-256 manifest outside it. The script refuses to overwrite an existing stage and reads committed files only.
5. Copy the complete production directory to a private backup outside `web/site`. Include hidden files and verify file counts and SHA-256 hashes. Record the location and release commit in a private release record.

## Deploy

Preserve the existing operational configuration. Move private tool directories, Git metadata and handover records into a private holding directory after verifying the complete backup. Copy only the staged public files into the document directory. Avoid mirror operations and changes to other sites.

Verify the public file hashes against the release manifest. Check HTTPS for the homepage, AI Workshop and marketplace. Confirm that private paths and operational configuration are inaccessible. Record the results and backup location privately.

## Roll back

Use the recorded complete backup. Preserve a separate copy of the failed release first. Restore the original production files and private directories from the backup, removing only files introduced by the failed release after checking the manifest. Verify restored hashes and HTTPS responses. Retain both backups and record the incident. The existing container configuration remains unchanged.

## 2026-12-17 — Connection Field

- Approved development commit `db7a4e6`
- Released main commit `d75e5877c902c387bd5dd8a7fbe349c51465c4e1`
- Previous production commit `55cd6b9980d3325919524cc47b8affe323d7144e`
- Build and 23 tests passed. All 49 public files matched the release manifest.
- The three HTTPS routes returned 200 with matching HTML. Field interaction, project links, community branding and private-path protection were checked.
- The private backup record is `20261217-193148-connection-field` under the established Garage release-backup directory. It contains the complete pre-release copy, both manifests and the detailed rollback record.
