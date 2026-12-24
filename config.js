// Growth Keys Christmas card: everything you are likely to change.
//
// PERSONALIZE BY LINK (one hosted card, one link per client):
//   index.html?name=Dana&business=Smith%20Plumbing
//
// "name" is the owner or contact's first name. "business" is the business name.
// Both are optional. If one is missing, or a merge tag arrives unfilled,
// the wording falls back to something that still reads naturally.
window.CARD = {
  // Used only when the link does not supply them.
  name: '',
  business: '',

  // Who signs the note.
  signedBy: 'The Growth Keys team',

  // The faces under the signature, in this order. Delete a line to remove someone.
  // "photo" is a square picture in the team folder. Leave it '' to show initials.
  // "company" is optional: use it for partners who work somewhere else.
  // A partner is left off the card that goes to their own company.
  team: [
    { name: 'Dustin Keeslar', role: 'Owner and Lead Strategist', photo: 'team/dustin.webp' },
    { name: 'Shaira Mendoza', role: 'Project Manager and Designer', photo: 'team/shaira.webp' },
    { name: 'Stephen Griffith', role: 'Full Stack Developer', photo: 'team/stephen.webp' },
    { name: 'Archie Brady', role: 'Web and SEO Partner', photo: 'team/archie.webp' },
    { name: 'Jason Mann', role: 'Photographer and Videographer', photo: 'team/jason.webp' },
    { name: 'Lauren Caggiano', role: 'Copy Editor', photo: 'team/lauren.webp' },
    { name: 'Jasmine Cousins', role: 'Direct Response Copywriter', photo: 'team/jasmine.webp' },
    { name: 'Bradley Cousins', role: 'Lead Designer', photo: 'team/bradley.webp' },
    { name: 'Joe Noorthoek', company: 'Growth Colab', role: 'Business Growth Strategist', photo: 'team/joe.webp' },
    { name: 'Jaret Wieland', company: 'Growth Colab', role: 'Business Growth Strategist', photo: 'team/jaret.webp' },
  ],

  // Show only these people on one business's card (business name in lowercase).
  teamFor: {
    'growth colab': ['Dustin Keeslar', 'Shaira Mendoza', 'Stephen Griffith'],
  },

  // Client logos for the cover, matched to "business" in the link (lowercase).
  // "plate" puts a white card behind logos that need a light background.
  // "showName" keeps the business name under a logo that is only a symbol.
  // "tall" gives detailed, upright artwork a little more height.
  // A business that is not listed here shows its name in type instead.
  logos: {
    'fort wayne door & dock': { file: 'logos/fort-wayne-door-dock.webp', plate: true },
    'growth colab': { file: 'logos/growth-colab.svg', showName: true },
    'bulldog battery': { file: 'logos/bulldog-battery.webp' },
    'indiana talent attraction': { file: 'logos/indiana-talent-attraction.webp', plate: true },
    'circle auto repair': { file: 'logos/circle-auto-repair.webp', plate: true },
    'carpet masters': { file: 'logos/carpet-masters.webp' },
    'util-locators': { file: 'logos/util-locators.webp' },
    'trusted': { file: 'logos/trusted-manufacturing.webp', plate: true },
    'quikcut': { file: 'logos/quikcut.webp', plate: true },
    'triton metal products': { file: 'logos/triton-metal-products.webp' },
    'hartley print': { file: 'logos/hartley-print.webp', plate: true },
    'music encounters': { file: 'logos/music-encounters.webp' },
    'unfiltered podcast': { file: 'logos/unfiltered-podcast.webp', tall: true },
    'from the top': { file: 'logos/from-the-top.webp', plate: true },
    'daylily estates': { file: 'logos/daylily-estates.webp', plate: true },
    'hassett designs': { file: 'logos/hassett-designs.webp' },
    'keller logistics group': { file: 'logos/keller-logistics-group.webp', tall: true },
  },

  // The note opens "Thank you for trusting us with [business] this year."
  // Give a business its own opening here if that reads badly with its name.
  thanks: {
    'trusted': 'Thank you for letting us work with',
  },

  // The year in "Looking ahead to ...".
  nextYear: '2027',
};
