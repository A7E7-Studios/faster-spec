# Waiting for you

Every message of any skill that leaves something with the owner, a progress report included, ends
with this block:

```
**Waiting for you**
1. **Q<n> <title>**: <the decision in one sentence>; <what it holds up>
```

- It lists everything still open, from earlier messages and sub-agents too, and stands nowhere
  else in the message. With nothing open there is no block.
- Each decision is also a question card, through the harness's question tool, asked once. One
  without an answer stays in the block under its number until it has one. What only the owner can
  do (a merge, a look at a device) is listed, and is no card.
- A card: 2–4 options, the recommended one first, its label ending "(Recommended)", one short
  description each, a preview where an example helps to compare. "Yes" accepts the
  recommendation. Claude Code's `AskUserQuestion` takes 4 questions a call and adds "Other" itself.
- Questions are numbered across the change (Q1, Q2, … never restarting), the card's header
  `Q<n>`. The go-ahead and a request to act for you (an install, a download) carry no number.

Without a question tool, the question in full takes the item's place in the block, every option a
list item of its own:

```
**Q1 <title>**: <the question>

- **a) <option> (Recommended)**
  - <what it means, what it costs, why it is recommended>
- **b) <option>**
  - <what it means, what it costs>
```

Never options run together on one line, and never a plain line right after a nested list: Markdown
folds it into the last bullet.
