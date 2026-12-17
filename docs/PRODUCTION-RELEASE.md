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
