// Everything personal on /meet and in the vCard comes from this one file.
// Change a value here and both the page and /harry-turnbull.vcf update on the next build.

export const meet = {
  siteUrl: 'https://harryturnbull.com',

  firstName: 'Harry',
  lastName: 'Turnbull',
  title: 'Head of Infrastructure',
  org: 'PauseAI',
  intro:
    'I run the tech behind PauseAI, which campaigns to pause frontier AI development until we know how to make it safe.',

  email: 'harry.turnbull@pauseai.info',
  // International format, used in the vCard (which makes it public)
  phoneIntl: '+44 7788 161913',
  whatsappUrl: 'https://wa.me/447788161913',
  linkedinUrl: 'https://www.linkedin.com/in/harry-turnbull/',
  pauseaiUrl: 'https://pauseai.info',

  // Path to a square JPEG under /public (e.g. '/meet/harry.jpg'), or null for the
  // initials placeholder. When set, it is shown on the page and embedded in the vCard.
  photo: null as string | null,

  // Netlify Forms form name; submissions show up under this name in the Netlify UI and API.
  formName: 'meet',
  vcardPath: '/harry-turnbull.vcf',
};

export const fullName = `${meet.firstName} ${meet.lastName}`;
