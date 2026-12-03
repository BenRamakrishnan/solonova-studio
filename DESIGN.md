# Solonova design

The independent studio identity pairs an oversized wordmark with a fluted orange resin S. On the homepage the sculpture crosses the last letters of the name. A move across the cover tilts it toward the pointer. Ember, Iris, and Tide let a visitor try three lighting treatments.

## Reference study

The four references informed different decisions in the new identity. The artwork, mark, copy, and layouts belong to this implementation.

| Reference | Observation | SOLONOVA application |
| --- | --- | --- |
| [amitch.design](https://www.amitchdesign.com/) | Physical objects invite exploration on a dark field. | A single resin sculpture responds directly to the pointer. |
| [Britt Taylor](https://btay.ca/) | Illustration gives the portfolio a personality before the visitor opens a project. | The orbital mark and the sculpture share a recognizable silhouette. |
| [L’Étude](https://letude.group/) | Work moves between image-led spreads and a compact index. | Two photographic covers introduce four interface studies. Each project has a permanent page. |
| [The Future in Black](https://www.thefutureinblack.com/) | Oversized lettering anchors compositions that layer type and artwork. | The lilac wordmark holds the first screen together. On phones the sculpture sits between the name and the introduction. |

## Composition and behavior

Use plum behind the opening spread and the estimate. Use warm paper for the portfolio and pricing controls, lilac for the studio process, and persimmon for the inquiry. Bricolage Grotesque carries the headings and prices. DM Sans carries the details. The sections share a left edge. Project photography keeps its own colors. [Color and type tokens](docs/design-tokens.md)

The work index identifies all six projects as self-initiated studies. The flagship pages pair a concept cover with the actual website preview. “View the interface” takes the visitor directly there. The project brief can carry the selected study or a configured INR estimate. Native radio controls, selects, links, and disclosures support the keyboard. Reduced motion holds the sculpture still while preserving its lighting controls.

## Artwork

The built-in ImageGen tool produced three original assets. The sculpture uses a transparent background. The architecture and jewelry images are concept art. The portfolio’s interface images come from the project's existing six previews. The display versions are kept together in [public/art](public/art/). The vector mark is defined in [layout.js](src/views/layout.js) and exported with [the brand generator](scripts/generate-brand-assets.mjs).

<details>
<summary>Image generation prompts and saved assets</summary>

### Studio sculpture

[AVIF](public/art/orbit-1120.avif) · [WebP](public/art/orbit-1120.webp)

> Use case: stylized-concept. Create a single isolated signature sculpture for Solonova, an independent digital design studio, as a genuinely transparent PNG with empty alpha around its silhouette and transparent holes. One large, bold, industrially feasible continuous ribbon twisting into a compact open S-shaped double orbit, like a stack of wide elliptical coils banked on a strong diagonal. A thick ribbed strip of translucent persimmon orange and cherry red polished optical resin. The ribbon surface consists of closely packed parallel fluted ridges that catch a broad softbox with gorgeous crisp cream highlights, internally refracted amber and deep burgundy shadows. Two offset overlapping elliptical lobes with clearly open negative spaces so the underlying page can be seen. Tactile manufactured object, photographed like contemporary art direction, strong architectural contours, restrained material realism. Three-quarter macro product portrait, whole object fully in frame, centered, near-square composition with 7 percent margin, slightly wider than tall. Floating, no floor, no background, no shadow plane, no supporting objects, no text, no watermark, no stars or cosmic imagery. The silhouette must be very legible on an almost-black aubergine website.

### Strata architecture

[Full cover](public/art/strata-1440.webp)

> Use case: photorealistic-natural. Full-bleed art-direction cover photograph for a fictional architecture portfolio called Strata. Wide horizontal 3:2 architectural photograph of monumental pale sand-coloured board-formed concrete planes, an off-centre deep rounded arch cut into a severe geometric volume, diagonal staircase on the left and a beautifully graded soft raking-shadow line from late morning sun. A narrow trapezoid of dusty pale blue sky. Slight weathering and real tactile travertine aggregate, calm measured shadows, shot straight on with a large format tilt-shift lens. Strong low viewpoint and negative space, a graphic composition reminiscent of architectural print monographs with no readable signage. Refined analog editorial art direction, authentic materials, muted warm bone, soft ochre and sky. No text, no mockup, no device, no border, no watermark, no people.

### Velour jewelry

[Full cover](public/art/velour-1440.webp)

> Use case: product-mockup. An original photographic cover for a fictional sculptural jewelry online store Velour. The whole frame is dark maraschino red and black cherry with tactile bunched merlot satin. A large polished silver broad sculptural split cuff, irregular folded organic oval with one open end, rests slightly off centre on the fabric ridgeline. One jeweller's hard narrow strip light creates a fine crisp white engraved highlight along the silver surface, a second soft light shows the deep red silk weave. Close-up macro still life, bold single-object composition with plenty of draped fabric breathing space, sophisticated fashion editorial with realistic material reflections, portrait-friendly centre composition in a landscape 3:2 photograph. Colour is saturated wine and scarlet with cool silver. No lettering, no watermark, no logos, no jewellery box, no people, no websites or frames.

</details>
