# Davonium Technologies

**Digital Products, Engineered for Impact.**  
**Useful Technology, Built with Care.**

This repository contains the Davonium Technologies corporate website, public visitor-support interface and private staff workspace.

## Public website
- Company overview and product information
- Services and scope boundaries
- Pricing enquiry information
- One selected illustrative hospitality showcase: Juniper Table
- Global Knowledge Centre landing page
- Contact and project-enquiry form
- DVNM Bot visitor support widget

## Public commercial products
- Marvel Chat — initial build available; active improvement continues.
- Ready2Go Learning — in development.
- DVNM TradeFlow — in development.
- LecturNex — lecturer-focused platform undergoing ongoing improvement.
DVNM Bot is the corporate website's visitor-support assistant, not a commercial product. DVNM Forge and DVNM Boards are not listed as commercial products. Davonium Nexus remains a private internal system.

## DVNM Bot privacy and behaviour
DVNM Bot is a company-support assistant, not a general-purpose chatbot.
- It answers questions about Davonium Technologies, its public products, services, approved pricing and company information.
- It uses OpenRouter through a Supabase Edge Function; provider credentials remain server-side.
- Common questions can be answered without calling the AI provider.
- A short-lived in-memory cache reduces repeated provider calls within a running Edge Function instance.
- Recent conversation context is kept only in browser memory and sent with follow-up questions; it is not written to a database. Closing the widget clears the visible conversation.
- Aggregate provider usage and hashed visitor rate-limit counters are retained to protect the free provider allowance.
- Unverified prices and unsupported product claims are not presented as facts.
- Complex or unsupported enquiries are directed to support@davoniumtech.com.

The in-memory cache is local to each Edge Function instance; it is not a shared Redis cache.

The visitor limit is 10 requests per visitor per day with a 10-second cooldown. The provider budget remains capped at 35 AI calls per day and 15 per minute to preserve headroom under OpenRouter's free-tier limits. The current free-model fallback chain starts with NVIDIA Nemotron 3 Ultra, then ERNIE 5.5 Flash Preview, then OpenRouter's free router. Availability and quality can vary by provider.

## Private staff workspace
Open /admin/ after deployment. Access requires an active Supabase Auth account registered in admin_users.

Workspace capabilities:
- Enquiry pipeline, contact details, notes and activity history
- Customer and project records
- Project milestones and notifications
- DVNM Bot company knowledge management and retrieval preview
- Pricing review and publication approval
- Bot usage, limits and OpenRouter connection test
- Existing staff role and access management

The workspace calls the authenticated dvnm-admin Edge Function. Visitor chat history is not available in the admin workspace because it is not persisted.

## Backend services
Supabase project: Davonium Corporate Staging.
- submit-enquiry — validates and records explicit website project enquiries.
- dvnm-bot — public, restricted company-support assistant.
- dvnm-admin — authenticated staff workspace API.

Only the Supabase publishable key is included in browser configuration. Service-role and OpenRouter keys must remain in Supabase Secrets.

## Development and deployment notes
- GitHub Pages project assets use relative paths.
- Light mode is the default; visitors can select dark mode.
- The visitor support widget keeps its transcript in page memory only.
- Do not publish numeric pricing until the owner has approved and published the pricing records in the staff workspace.
- The Juniper Table hospitality showcase is illustrative and must not be represented as a real restaurant, customer, menu, inventory or live booking service.
- The public PWA caches the public website shell and visited pages for offline reading; live chat, enquiry submission, the admin workspace and external product websites require a connection.
- Davonium Nexus is a private internal system and is not part of the public SaaS product catalogue.

## Advertising verification file
- Keep the root-level `app-ads.txt` file in place. It contains the existing authorized-seller declaration used for mobile-app advertising verification. Do not delete it, rename it, or change its publisher line without the account owner's exact replacement text.
