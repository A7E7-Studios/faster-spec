# Look: <change title>

**Status:** waiting for the owner

<Exactly that line until the owner picks, then `**Status:** picked`. The gate fails a pull request
whose look still waits.>

## The owner's answers

- <The owner's words, as given, and what they changed on the page. One line per answer, written
  before anything is redrawn. "None yet." until the first.>

## Pick

**<Direction name>**: <recommended, or picked; why, in the owner's terms and against the research,
in two or three sentences>.

Once picked, the board: `specs/<domain>/<capability>/looks/<name>.html`, self-contained as
`looks.html` is, one `<section id="<screen>-<state>">` per state the scenarios name:

| Section | Screen | State |
|---|---|---|
| `<screen>-<state>` | <screen> | <state: default, empty, loading, error, selected, …> |

## Other direction

- **<Direction name>**: <the reference product it follows, and why not>. "None." with one direction.

## Components

- **Tokens:** <the tokens file the board is built on>.
- **From the catalogues:** <component>, <component>.
- **New:** <component>: <what it is, and why no catalogue component fits>.

## States

Only with a profile (`design.profiles`). The board shows a screen whose layout changes with its
width at the profile's narrowest width too, and each new component in every state of the profile's
list that applies; the table lists the new components, and goes without one.

| Component | States on the board | States that do not apply, and why |
|---|---|---|
| <component> | <default, hover, focus, disabled, …> | <state>: <why this component is never in it> |

## Critique

| Principle of the brief | How the pick holds it, or the trade-off left |
|---|---|
| <principle> | <how> |

## Accessibility

| Check | Holds when | Result |
|---|---|---|
| Contrast | text 4.5:1, large text and control boundaries 3:1, in each theme | <the lowest ratios> |
| Focus | visible on every control, in reading order | <how it shows and moves> |
| Hit sizes | at least 24 px, and the platform's own minimum on touch | <the smallest target> |
| Text scaling | the layout holds at 200 % text | <what happens> |
| Motion | nothing needed moves under reduced motion; nothing flashes | <what moves> |
| Colour not the only cue | a word, an icon or a shape goes with it | <what goes with each> |
| Labels | every control and meaningful image has one | <how> |

## Research

- <Guideline, or how a named product does it>: <what it implies here> (<source>).
