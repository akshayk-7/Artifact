# Artifact: Developer Platform Workflow

**Artifact** is a developer-first platform designed to help you monetize your private GitHub repositories. It provides a secure, automated pipeline for selling access to your code, handling everything from authentication to release delivery.

This document outlines the core system workflows, broken down by user role.

---

## 🔐 1. Authentication & Security
The platform uses a strict **GitHub-Native Authentication** model.
- **Workflow**: 
  1. User clicks "Connect GitHub".
  2. System redirects to GitHub OAuth.
  3. GitHub authenticates the user and returns an identity token.
  4. System creates or updates the user record (syncing username, avatar, and ID).
  5. A secure session is established.
- **Why**: This ensures that every user is a verified GitHub identity, which is crucial for managing access to code repositories.

---

## 👨‍💻 2. Seller Workflow (The Creator)
As a platform owner/seller, your goal is to turn a private repo into a sellable product.

### Phase A: Product Creation
1.  **Link Repository**: You navigate to the Dashboard and create a new Product. You specify the name, slug (URL friendly), and description.
2.  **GitHub Connection**: You provide the "Repo Owner" and "Repo Name" (e.g., `my-org/super-tool`).
3.  **Pricing Models**: You define how users can access it (One-time purchase, Subscription, or Free/Open).

### Phase B: Release Management
Artifact doesn't just link to GitHub; it *snapshots* your code.
1.  **Create Release**: You go to the "Releases" tab of your product.
2.  **Select Source**: You enter the specific **Tag** (e.g., `v1.0.0`) or **Branch** (e.g., `main`) you want to package.
3.  **Automated Ingestion** (System Action):
    *   The system triggers a background job (via Inngest).
    *   It securely connects to GitHub using your credentials.
    *   It downloads the source code archive for that specific tag.
    *   It uploads this "immutable artifact" to a private, encrypted AWS S3 bucket.
4.  **Publish**: The release becomes available to licensed users.

---

## 🛒 3. Customer Workflow (The Developer)
For users who want to buy or access your tools.

### Phase A: Discovery & Access
1.  **Browsing**: Users visit your public product page (e.g., `/product/super-tool`).
2.  **Request Access**: 
    *   They click "Get Access" or "Buy License".
    *   If manual approval is required, a request enters the Seller's queue.
3.  **Licensing**: Once approved (or purchased), the system grants a `License` record linked to their GitHub ID.

### Phase B: Consumption
1.  **Dashboard**: The user sees "Super Tool" in their personal dashboard.
2.  **Release History**: They can view the full timeline of versions (v1.0, v1.1, v2.0).
3.  **Secure Download**: 
    *   User clicks "Download v1.0".
    *   System validates their active license.
    *   System generates a temporary, pre-signed URL to the private S3 bucket.
    *   User downloads the `.zip` file.
    *   *Note: The user never gets direct access to your private GitHub repo, protecting your IP.*

---

## ⚙️ System Architecture Highlights
*   **Next.js App Router**: Powers the reactive frontend and API routes.
*   **Prisma Postgres**: Manages complex relationships between Users, Products, and Licenses.
*   **Inngest**: Handles long-running reliability tasks (zipping, uploading) so the UI never freezes.
*   **AWS S3**: Provides durable, secure storage for the code artifacts.
