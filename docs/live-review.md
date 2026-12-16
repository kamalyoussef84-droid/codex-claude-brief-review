# A live cross-review of a fictional badge order

Recorded with Codex CLI 0.173.0 and Claude Code 2.1.332. The brief is fictional. The four reviews below came from live CLI calls. Reviewer text is preserved, including mistakes. The offline demo uses a shorter, scripted exchange.

**What to check.** Both reviewers recommend 175 badges. In its first answer Claude misclassifies the surplus. After issuing 144 badges, 31 blanks remain. Of those, eight are required spares and 23 come from pack rounding. The second review also checks the six-pack limit at 142 people. Run [the arithmetic check](../examples/check-badges.mjs) with Node to verify the numbers.

## Original question

```text
# Badge order

Should we approve the proposed order of 150 badges?

- List A has 86 names and list B has 64.
- Exactly 12 people appear on both. Neither list has internal duplicates.
- Six additional staff appear on neither list. Each person needs one badge.
- Add 5% blank spares on top of all people, staff included. Round the spare count up.
- The printer sells sealed packs of 25 and there is no existing inventory.

Check the arithmetic and state the smallest order that satisfies all rules.
```

## Independent reviews

### Codex · Revise

```text
The smallest compliant order is **175 badges (7 packs)**. The proposed 150 badges fall short by two.

- Unique attendees: 86 + 64 − 12 = 138.
- Including staff: 138 + 6 = 144.
- Required spares: 5% of 144 = 7.2, rounded up to 8.
- Total required: 144 + 8 = 152 badges.

The key oversight is that 150 badges leave only six blanks, while eight are required.

Verification: Six packs provide 150 badges, which is insufficient. Seven packs provide 175 badges, making this the smallest compliant order.
```

### Claude · Revise

```text
The proposed 150 badges is too few. It appears to come from adding the two lists (86 + 64 = 150). That double-counts the overlap and leaves out the staff and the spares.

**Recomputation:**
- Unique people on the lists: 86 + 64 − 12 = 138
- Plus 6 staff on neither list: 138 + 6 = 144 people
- Spares: 5% × 144 = 7.2, rounded up to 8
- Badges needed: 144 + 8 = 152
- Packs of 25 with no inventory: 152 ÷ 25 = 6.08, so 7 packs, which is 175 badges

**Most consequential oversight:** 150 is 6 full packs, so it looks like a clean order. But it is 2 badges short of the 152 required, so the rules force a seventh pack. The surplus is 23 badges: 8 intended spares plus 15 extra from pack rounding.

**Correction:** Order 7 packs (175 badges), not 150.

**Verification step:** Merge the two lists and remove duplicates, then confirm the unique count is 138 and that exactly 12 names matched. Confirm the 6 staff are truly absent from both lists, then recompute 144 × 1.05 = 151.2. If the true headcount after deduplication is 150 or fewer (e.g., the staff are already listed), six packs could suffice. Otherwise, approve only the seven-pack order.
```

## Cross-review 1

### Codex · Revise

```text
The original proposal is two badges short. Order 175 badges (7 packs), the smallest compliant quantity.

- Unique listed people = 86 + 64 − 12 = 138.
- Including staff = 138 + 6 = 144.
- Required spares = 5% × 144 = 7.2, rounded up to 8.
- Minimum requirement = 144 + 8 = 152 badges.

My verdict remains unchanged. The other review confirms the calculation but contains two errors.

First, 175 badges leave 31 blanks after issuing 144 badges. These comprise 8 required spares and 23 additional badges from pack rounding.

Second, a headcount of 150 or fewer does not guarantee that six packs suffice. The maximum compliant headcount for 150 badges is 142, since 142 + 8 = 150, whereas 143 + 8 = 151. The brief explicitly establishes 144 people.

Verification: Six packs provide 150 badges, below the required 152. Seven provide 175, confirming the minimum compliant order.
```

### Claude · Revise

```text
The proposed 150 badges is two short. The smallest compliant order is 7 packs (175 badges).

Evidence:
- Unique list names: 86 + 64 − 12 = 138
- Plus 6 staff on neither list: 144 people
- Spares: 5% of 144 = 7.2, rounded up to 8
- Required: 144 + 8 = 152
- Packs: 152 / 25 = 6.08, so 7 packs (175). Six packs (150) cover all 144 people but leave only 6 spares, not 8.

Re-check against the other review: Its arithmetic matches mine exactly, and its framing ("only six blanks versus eight required") states the shortfall more clearly. The strongest objection concerns my earlier answer, not the figures. I suggested six packs might suffice if staff were already listed. The brief says the staff appear on neither list, so that hedge contradicts the given facts. I have dropped it. My claim that 150 came from 86 + 64 is a plausible guess, not established.

Remaining disagreements: none on the result.

Verification: Recompute 138 + 6 = 144, then ceil(0.05 × 144) = 8 and 144 + 8 = 152. Confirm that 6 × 25 = 150 < 152 ≤ 175 = 7 × 25.
```

## Your decision

What can you verify? Which assumptions remain open? Who will decide?

Check the evidence before acting. A matching verdict does not verify the result.
