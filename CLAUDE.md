# Working rules

## Merge and deploy without asking
For work the owner has asked for: open a pull request, and once CI passes, merge it
and let it deploy. Do not wait for a separate go-ahead. Then check that the deploy
succeeded and the live site has the change.

Do not merge if CI is failing, there is a merge conflict, or a review comment is open.
