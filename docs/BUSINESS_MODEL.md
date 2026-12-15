# Business model and customer validation

Date: 2026-12-15. Status: ASSUMPTION for pricing/demand; PARTIALLY VERIFIED for provider feasibility. No customer interviews, sales, payment integration or outreach messages were performed in Phase 0.

## Offer hypotheses

| Offer | Proposed price | Scope and constraints |
| --- | --- | --- |
| Free | 0 VND | Basic gameplay, private quiz creation and up to 30 players; capacity conditional on cloud/WAN validation |
| Event Pass | 19,000 VND/event | Initially test a 24-hour activation window for one scheduled event/room, capacity target 100 only after validation, branding and export; no automatic renewal |
| Creator Pro | 49,000 VND/month | Research recurring creator/hosting needs; larger rooms and tools require evidence; billing implementation deferred |

An event is one room/game, not unlimited concurrent rooms. Display start/end, capacity, refund conditions and what happens on failure before sale. Do not sell capacity beyond tested cloud limits. Free also has no ads initially, so do not market paid ad removal as extra value until that distinction exists. No infrastructure spend can be justified by hypothetical revenue. At 19,000 VND, one settled, non-refunded external purchase would satisfy the initial revenue range; owner transfers and test money do not count. Approximately 158 passes/month or 62 Pro-months would produce 3 million VND gross before fees, refunds, taxes and expenses; these are arithmetic, not a forecast.

## Payment options and evidence

All sources accessed 2026-12-15. Never commit the owner's banking details, identity documents, private credentials or provider keys.

| Option | Verified provider facts | Unknowns / launch conditions |
| --- | --- | --- |
| Manual bank transfer | An account-holder can confirm money received from their own bank record; no integration needed. Fees and account eligibility depend on the chosen bank; not verified for the owner | Owner chooses a lawful account and confirms bank tariff, business-use policy, refunds and recordkeeping. Confirm statement, not screenshot. Operational reconciliation is manual |
| Bank-generated VietQR transfer | QR is an initiation mechanism, not proof of settlement. Generate with the selected bank's own app after approval; no external QR API required | No claim that all VietQR services are free. NAPAS standard, VietQR.io and VietQR.vn are different parties/products. Automated commercial VietQR.vn API lists percentage/fixed fees, so defer it |
| payOS | Official organization verification supports individuals, households and businesses; individual signup guidance describes CCCD and same-owner bank account. A2A funds go directly to seller's bank | Owner's specific bank eligibility and KYC acceptance NOT RUN. Provider marketing says free collection, but detailed 2026 pricing describes an initial 600 transactions and PRO pricing; do not assume unlimited permanent free use |

payOS pages: [verification](https://payos.vn/docs/huong-dan-su-dung/xac-thuc-to-chuc/), [individual onboarding](https://payos.vn/cong-thanh-toan-cho-ca-nhan-khong-can-giay-phep-kinh-doanh-dang-ky-5-phut-bang-cccd/), [settlement overview](https://payos.vn/thu-ho/), [dated pricing](https://payos.vn/bang-gia-payos-2026-goi-mien-phi-goi-pro-va-cach-tinh-phi-tung-giao-dich/). The price page was discoverable and initially readable but later full retrieval failed. Public evidence supports investigation, not final contract terms. Confirm tariff, supported bank, activation/expiry of free allocations, limits, refund support and settlement exceptions in writing before selection. No specific onboarding time is promised.

[VietQR.vn service fees](https://api.vietqr.vn/vi/tong-quan/gioi-thieu-chung) show 0.8% plus VAT or 1,600 VND plus VAT per transaction for different service tiers; this does not describe all QR bank transfers. A 1,600 VND fixed fee alone is about 8.4% of a 19,000 VND pass. Do not conflate QR image generation with automated reconciliation.

## Obligations and release boundary

Provider eligibility does not establish legal permission to sell games/services. [Vietnam Ministry e-commerce guidance](https://www.idea.gov.vn/default.aspx?category_id=6e3f3b28-3917-4816-83c5-a331259dd181&do=detail&id=0ddbd0ee-5155-4dad-aaa3-a00015867976&page=news) describes seller obligations under updated e-commerce rules. Applicability to this owner and product, business/household registration, tax declarations/invoicing, website notification, consumer disclosures, personal-data/cross-border processing and potential online-game classification remain **BLOCKED for commercial launch pending an owner-specific qualified review**. No tax exemption, threshold or gaming-license conclusion is asserted. Collect no real payments in Phase 0. Before Phase 7: resolve classification, then document lawful seller identity, terms/privacy, total price, cancellation/refund support and retention obligations.

## Payment boundary design

Order states: CREATED → PENDING → PAID → ENTITLEMENT_GRANTED; alternatives EXPIRED, CANCELLED, REFUNDED. Server stores integer VND, immutable offer version and unique external transaction ID. Provider adapter verifies signature, merchant, currency, amount, order and status; reconciliation confirms settlement. Atomic idempotent entitlement grant keyed by transaction, audit reason and approver for manual grants. Browser redirects and QR/screenshot uploads cannot grant access. Manual initial pilot after legal readiness is the lowest-integration option; payOS is a later conditional candidate. No provider SDK or webhook is implemented here.

## Validation experiments

1. Recruit first 10 independent club hosts through owner-approved warm campus introductions, club Facebook/Zalo groups with admin permission, and friend referrals. Prepare interview/demo materials; do not send messages without authorization. Record channel and time spent, not invented CAC. Ask about the last event, workaround, frequency, budget authority and cancellation pain before showing pricing.
2. Offer a guided 10–30 person pilot; observe at least 5 hosts independently building 5 questions. Hypothesis: at least 4/5 finish in 10 minutes without intervention. If fewer, simplify editor/setup before adding features.
3. Run 10 real hosted sessions and reach 100 consented real players with honest manual deduplication. Log join failures, completion, device/network and post-event host willingness to reuse. Target at least 7/10 completed and 3 hosts returning within 14 days as decision thresholds, not predicted results.
4. After payment/legal gate, offer 19,000 VND pass to 10 qualified hosts with an actual upcoming event. Seek first genuine purchase; if nobody buys, interview objections and test feature/package changes before subscriptions. Do not fake scarcity or count verbal interest as revenue.
5. Explore the next 10 hosts only after onboarding/recovery issues are fixed. Pause a channel after 20 qualified conversations with no scheduled pilots; report small sample bias and qualitative reasons.

Growth loop: host creates quiz → invitation in an existing group → guests finish a fun session → optional “Host your own” on results → new host. Measure attributable invite opens → valid joins → completed players → create clicks → first hosted completion; no forced account before play. Record cash costs (initially zero) and hours per activated host separately. Streamers and small businesses are later channels once latency, moderation and event recovery are dependable. No success probability or market-size estimate is assigned.
