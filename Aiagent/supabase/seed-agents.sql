-- Seed data: 5 ready-made business-automation agents.
--
-- HOW TO USE
-- 1. Sign into your deployed app once with the Google account you want
--    listed as the seller. This creates its profiles row automatically.
-- 2. In the Supabase SQL editor, run:
--      select id, email from public.profiles where email = 'your-seller-account@example.com';
--    and copy the id (a uuid).
-- 3. Replace YOUR_SELLER_ID below (all 5 occurrences) with that uuid.
-- 4. Run this whole file. All 5 agents are inserted as status = 'live'
--    (seeded listings skip the review queue since you're seeding them yourself).

insert into public.listings
  (seller_id, name, tagline, description, category, price, throughput, rating, deployments, status)
values
  (
    'YOUR_SELLER_ID',
    'Ledger',
    'Reconciles invoices and expenses against your books, nightly.',
    'Ledger pulls invoices and expense receipts from email and drive, matches them against your accounting ledger, flags mismatches over a threshold you set, and drops a daily reconciliation summary into Slack. Handles multi-currency and duplicate detection out of the box.',
    'Finance Ops',
    49,
    '~1,200 line items / mo',
    4.8,
    214,
    'live'
  ),
  (
    'YOUR_SELLER_ID',
    'Frontdesk',
    'Triages support tickets and drafts first replies in your voice.',
    'Frontdesk reads incoming tickets, tags priority and category, drafts a reply matched to your tone guide, and escalates anything touching billing or churn risk straight to a human. Plugs into Zendesk, Intercom, or a shared inbox.',
    'Support',
    39,
    '~400 tickets / mo',
    4.6,
    331,
    'live'
  ),
  (
    'YOUR_SELLER_ID',
    'Scout',
    'Qualifies inbound leads and enriches your CRM before your team touches them.',
    'Scout scores inbound leads against your ICP, enriches company and contact fields from public sources, and routes qualified leads to the right rep with a one-line brief. Disqualified leads get a polite auto-nurture sequence instead of silence.',
    'Sales',
    59,
    '~800 leads / mo',
    4.7,
    178,
    'live'
  ),
  (
    'YOUR_SELLER_ID',
    'Minutes',
    'Turns meeting recordings into action items assigned to owners.',
    'Minutes joins or ingests recordings, produces a short summary, and extracts action items with an owner and due date guessed from context. Posts to the relevant project channel and creates tracker tickets for anything tagged "build".',
    'Scheduling',
    29,
    '~60 meetings / mo',
    4.9,
    402,
    'live'
  ),
  (
    'YOUR_SELLER_ID',
    'Restock',
    'Watches inventory levels and follows up with suppliers before you run out.',
    'Restock monitors stock levels against reorder points, drafts purchase orders, and chases suppliers by email when a confirmation is overdue. Learns seasonal demand patterns after about six weeks of data.',
    'Operations',
    45,
    '~150 SKUs tracked',
    4.5,
    96,
    'live'
  );
