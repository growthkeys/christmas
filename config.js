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
  team: [
    { name: 'Dustin Keeslar', role: 'Owner and Lead Strategist', photo: 'team/dustin.webp' },
    { name: 'Shaira Mendoza', role: 'Project Manager', photo: '' },
    { name: 'Stephen Griffith', role: 'Full Stack Developer', photo: '' },
    { name: 'Archie Brady', role: 'Web and SEO Partner', photo: 'team/archie.webp' },
    { name: 'Jason Mann', role: 'Photographer and Videographer', photo: '' },
    { name: 'Lauren Caggiano', role: 'Copy Editor', photo: 'team/lauren.webp' },
  ],

  // The year in "Looking ahead to ...".
  nextYear: '2027',
};
