# Solonova Studio design

The homepage opens with a ring of portrait frames. As the camera moves through the ring, the portraits become a filmstrip against a blue and peach sky. The six self-initiated website concepts provide the content of the reel, gallery and work index. [Live website](https://benramakrishnan.github.io/solonova-studio/)

## Reference

The December redesign follows the home, work and services experiences of [SoConn Media](https://soconn-media.vercel.app/). The opening camera move, black gallery, pinned service posters, five-stage process, hover previews and contact composition informed the implementation. The imagery, studio identity, film, services and booking copy were developed for Solonova.

## Interaction

- Drag the filmstrip or move the pointer over it. Select a frame or **Play reel** to watch the silent 14-second film. The intro runs on first entry and can be skipped or replayed from the film viewer. A slow initial connection preserves the visible hero as it loads. **Pause motion** also switches the service and process sequences to manual controls.
- In the gallery, hovering reveals the corresponding interface. The work index provides category filters, a full-screen project viewer and a permanent page for every study.
- Five sets of editorial posters introduce the services. The process icons move from the introductory sentence to a timeline whose stages support scrolling, touch and keyboard input.
- The services page links directly to each photographic chapter. The booking section retains the INR estimate, editable project brief, WhatsApp draft, email and terms.

## Identity

Instrument Serif and its italic cut carry the studio wordmark and editorial headlines. Geist and Geist Mono carry navigation, controls, process titles and captions. The S monogram is an outline of the licensed display face with a pink full stop. Both the monogram and the social card can be regenerated from the [brand generator](scripts/generate-brand-assets.mjs). Palette values and type roles are recorded in the [design tokens](docs/design-tokens.md).

## Original imagery

The six interface previews in [the showcase](public/showcase/) are the original project designs. The studio stills depict creative work for art direction. The generated photographs are illustrative. The silent film combines the studio stills, concept art and interface captures and is served on demand. [Optimized artwork and films](public/reel/)

<details>
<summary>Image generation prompts and saved assets</summary>

### Sunset background

[Desktop sky](public/reel/sky.avif) · [Phone crop](public/reel/sky-mobile.avif)

> Generate a photorealistic, filmic 3:2 landscape background photograph for a high-end digital studio motion reel. Only an open evening sky. The upper two-thirds is softly textured periwinkle and silvery cornflower blue sky with diffuse indigo wisps, the lower third is a soft peach, pink and amber afterglow above a very low pale blue-violet cloud bank. Quiet center, inviting light, subtle analog grain, medium-low contrast. The viewpoint is up in the air. No sun disc, no land, no sea, no horizon objects, no text, no logos, no stars, no borders. This photograph will be cropped horizontally to a wide full-screen hero and vertically on a phone.

### Editorial stills

The six outputs are [direction](public/reel/direction-wide.webp), [architecture](public/reel/stone-wide.webp), [jewelry](public/reel/silver-wide.webp), [camera](public/reel/camera-wide.webp), [workstation](public/reel/studio-wide.webp), and [acrylic study](public/reel/object-wide.webp).

> Create ONE carefully aligned photography contact sheet, exact 3 columns and 2 rows of six different edge-to-edge portrait photographs. Master canvas landscape 3:2. Equal-size square cells aligned perfectly with no gutters, frames, text or dividers. Art direction for a contemporary Indian independent digital design studio: (top left) a candid Indian woman creative director in cobalt workwear handling bold orange color swatches in warm daylight in a real studio; (top middle) close crop of a pale cream architectural spiral against an azure sky with afternoon shadows; (top right) a sculptural silver ring on rich wine red folds of satin lit like fashion editorial; (bottom left) a hand in a dark studio turning the focus ring on a vintage cinema camera, with teal edge light; (bottom middle) actual close side-view of a designer's hands at a laptop laying out a website in a sunlit workroom, papers and sketches, realistic reflections; (bottom right) a striking luminous vermilion orange translucent folded acrylic object against a pale pink photographic sweep. All six should feel like expensive analogue magazine photographs with bold tones, tactile material, black details, subtle paper grain, beautiful color and directional light. Important exact six panels and no type, no handwriting, no interface labels, no text or logos.

### Concept gallery art

[Lumina](public/reel/cover-lumina.webp) · [Apex](public/reel/cover-apex.webp) · [Kroma](public/reel/cover-kroma.webp)

> Create a single high-end art direction triptych as one 3:2 landscape image, three distinct edge-to-edge vertical photographic panels exactly equal in width, with straight invisible boundaries at one-third and two-thirds and no type, logos, borders, gutters or graphic overlay. Each panel will serve as the cover of a different digital design portfolio project. LEFT: a genuine macro still life of translucent icy cyan optical glass cubes interlocking and splitting a clean beam of afternoon blue light, dark teal studio around them, bold geometric and luminous texture for an AI workflow concept. MIDDLE: an architectural sculpture of ascending parallel brushed silver fins rising from sandy stone against a bright pale blue sky, warm sun glancing off the fine metal surfaces, strong cropped upward composition, luxurious and quiet for an independent financial interface study. RIGHT: close macro detail of a vintage cinema lens, circular black textured barrel and a vivid lilac and orange light reflected in its glass, against a rich violet and tangerine studio set, vivid analogue color. Real physical objects, premium editorial photography, a tactile three-photo story. Fill the canvas precisely and keep all three compositions vertically crop friendly.

### Strata architecture

[Full cover](public/art/strata-1440.webp)

> Use case: photorealistic-natural. Full-bleed art-direction cover photograph for a fictional architecture portfolio called Strata. Wide horizontal 3:2 architectural photograph of monumental pale sand-coloured board-formed concrete planes, an off-centre deep rounded arch cut into a severe geometric volume, diagonal staircase on the left and a beautifully graded soft raking-shadow line from late morning sun. A narrow trapezoid of dusty pale blue sky. Slight weathering and real tactile travertine aggregate, calm measured shadows, shot straight on with a large format tilt-shift lens. Strong low viewpoint and negative space, a graphic composition reminiscent of architectural print monographs with no readable signage. Refined analog editorial art direction, authentic materials, muted warm bone, soft ochre and sky. No text, no mockup, no device, no border, no watermark, no people.

### Velour jewelry

[Full cover](public/art/velour-1440.webp)

> Use case: product-mockup. An original photographic cover for a fictional sculptural jewelry online store Velour. The whole frame is dark maraschino red and black cherry with tactile bunched merlot satin. A large polished silver broad sculptural split cuff, irregular folded organic oval with one open end, rests slightly off centre on the fabric ridgeline. One jeweller's hard narrow strip light creates a fine crisp white engraved highlight along the silver surface, a second soft light shows the deep red silk weave. Close-up macro still life, bold single-object composition with plenty of draped fabric breathing space, sophisticated fashion editorial with realistic material reflections, portrait-friendly centre composition in a landscape 3:2 photograph. Colour is saturated wine and scarlet with cool silver. No lettering, no watermark, no logos, no jewellery box, no people, no websites or frames.

</details>
