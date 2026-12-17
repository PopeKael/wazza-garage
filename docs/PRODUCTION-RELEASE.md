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


## 2026-12-17 — Homepage social image

- Released commit `b3595c856be368669c44b017369d253879788874`.
- Added the 1200 × 630 PNG at `/assets/garage-alchemy-social-v1.png` and updated homepage social metadata.
- Build and all 24 regression tests passed. All 50 release files matched the SHA-256 manifest.
- Public homepage and image returned HTTP 200. Browser, Twitterbot and Facebook crawler requests returned the matching PNG with the correct MIME type and dimensions.
- Verified the remaining production files were unchanged. No container configuration or services were modified.
- The verified private backup and rollback record are under `20261217-200232-social-image` in the Garage release-backup directory.
- To roll back, restore `index.html` from the backup and remove the new image after checking its release hash.


## 2026-12-17 — Marketplace social image

- Released commit `83c3894785530962f01319732aff3aac2885bdac`.
- Added the dedicated 1200 × 630 PNG at `/assets/ai-marketplace-index-social-v1.png` and page-specific sharing metadata for `/marketplace/`.
- Build and all 25 regression tests passed. All 51 release files matched the SHA-256 manifest. The remaining production files were unchanged.
- Public marketplace and image requests returned HTTP 200 for browser, Twitterbot and Facebook crawler user agents. The image MIME type and dimensions matched. The homepage image, marketplace JavaScript and data retained their expected hashes.
- The verified private backup is `20261217-200734-marketplace-social` in the Garage release-backup directory.
- To roll back, restore `marketplace/index.html` from the backup and remove the new image after checking its release hash.


## 2026-12-17 — AI Workshop social image

- Released commit `61951415332e73b2a3d7c9c4fa8ea773d383714c`.
- Added the dedicated 1200 × 630 PNG at `/assets/ai-workshop-social-v1.png` and updated sharing metadata for `/ai/`.
- Build and all 26 regression tests passed. All 52 release files matched the SHA-256 manifest. Remaining production files were unchanged.
- Public AI Workshop and image requests returned HTTP 200 for browser, Twitterbot and Facebook crawler user agents. The homepage and marketplace retained their dedicated images and matching hashes.
- The verified private backup is `20261217-201208-ai-workshop-social` in the Garage release-backup directory.
- To roll back, restore `ai/index.html` from the backup and remove the new image after checking its release hash.
