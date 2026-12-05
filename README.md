# Salon demo website ("Your Salon")

A one-page salon website used to show salons what Selvaxa can do: their own website with online
booking built in. It uses placeholder details (name, city, phone, hours) so it can be shown to any
salon. Arabic first, with an English switch.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The page. English text sits next to the Arabic in `data-en="..."` |
| `styles.css` | The look: white marble, navy, champagne-gold hexagons |
| `app.js` | Language switch, open/closed badge, booking, photo pop-up |
| `favicon.svg` | Hexagon icon for the browser tab |

## Booking (Selvaxa)

`app.js` asks `https://demo.book.selvaxa.com/api/embed/info` whether the demo salon exists
(`CONFIG.salon` in `app.js`).

- **Demo salon exists and is active:** its live Selvaxa booking appears in the booking box, and
  every "Book" button opens the Selvaxa pop-up.
- **Not found:** the booking box shows a preview of the booking form, and "Book" scrolls to it.

To show live booking, the demo business is `demo` (demo.book.selvaxa.com) in the
Selvaxa admin, with sample services, prices and hours. Edit them there or in its owner dashboard.

## Making a site for a salon that signs up

Copy this folder, then replace the placeholders in `index.html` (name, city, phone, hours, map and
Instagram links), the hours in `app.js` (`CONFIG.opens/closes` and the texts), and `CONFIG.salon`.
Swap the Unsplash sample photos for the salon's own.

## Preview locally

```powershell
npx serve . -l 4321
```

## Publish

Published on GitHub Pages from a public repo. This folder is the source: to publish a change, copy
the files into a clone of that repo and push. Commit there with the GitHub noreply address so a
personal email doesn't show in the public repo. GitHub Pages updates in about a minute.
