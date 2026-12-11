# Love Wins Era live previews

- /embeds/blog/ — reads the first three articles from the current magazine index, in index order.
- /embeds/storefront/ — displays the featured available offer and all departments.
- / — displays one blog card and one shop card, plus navigation.

No separate catalog or scheduled job is required. Every page load reads the current published HTML. Publish the newest blog article at the top of the blog index. For a new shop offering, add `data-published="YYYY-MM-DDTHH:MM:SSZ"` on the existing offer's article element; for jewelry, set `"published":"YYYY-MM-DDTHH:MM:SSZ"` on its JSON entry. Newest dated available offers win; existing undated items use catalog order. Sold jewelry and coming-soon offers are excluded. The embed cards link to the existing shop departments instead of duplicating checkout and forms.

For an iframe, use the full HTTPS embed page URL. The page is responsive; select an embed height that fits the visible content. The host must support external HTML iframe embeds.