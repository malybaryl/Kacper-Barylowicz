# Portfolio updates

## Full-screen portrait and 3D section materialization

Continue [PR #49](https://github.com/malybaryl/Kacper-Barylowicz/pull/49).

- Make the Hero portrait stage fill the viewport, with the portrait fully unfolded by the middle of the stage on desktop and mobile. Keep the quote readable and prevent cropping of controls or horizontal overflow.
- Tie the artifact, reveal mask and laser contact point to the rendered animation progress in both scroll directions. Preserve distinct section choreographies and replace the flagship project's lateral entry with a center-out materialization.
- Preserve readable static content, keyboard navigation, the reduced-motion preference and the animation toggle. Check mobile portrait, landscape and desktop.

## Portfolio years in the footer

- Display `Od 2024` in Polish and `Since 2024` in English based on the [first website commit](https://github.com/malybaryl/Kacper-Barylowicz/commit/2f3bb9f).
- Show the current copyright year in static HTML and update it from the browser clock on page load so the year rolls over without a redeploy.
