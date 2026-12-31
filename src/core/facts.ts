import type { BugId } from './catalog';

export interface Fact {
  headline: string;
  year: string;
  story: string;
  source: { name: string; url: string };
}

/** The real incidents behind the bugs. Every claim was checked against its source. */
export const facts: Partial<Record<BugId, Fact>> = {
  'scanner-demo': {
    headline: 'Windows 98 crashed on stage',
    year: '1998',
    story:
      'Bill Gates was showing off Windows 98 to a trade show audience when plugging in a scanner crashed the computer. “That must be why we’re not shipping Windows 98 yet,” he said.',
    source: { name: 'BBC News', url: 'http://news.bbc.co.uk/2/hi/science/nature/81155.stm' },
  },
  helper: {
    headline: 'Microsoft Bob moved in',
    year: '1995',
    story:
      'Microsoft Bob replaced the desktop with a cartoon house. A dog named Rover and other characters explained everything in speech balloons. It lasted about a year.',
    source: { name: 'Technologizer', url: 'https://technologizer.com/2010/03/29/microsoft-bob/index.html' },
  },
  megastore: {
    headline: 'A $13,000 lens for $94',
    year: '2019',
    story:
      'On Prime Day, Amazon listed high-end camera gear at $94.48. One buyer reported getting a $13,000 lens for that price. “Literally everything is $94.48,” another wrote.',
    source: {
      name: 'PetaPixel',
      url: 'https://petapixel.com/2019/07/17/amazon-accidentally-sold-13000-camera-gear-for-100-on-prime-day/',
    },
  },
  'runaway-order': {
    headline: 'The 45-minute shopping spree',
    year: '2012',
    story:
      'Old code left on a Knight Capital server turned 212 customer orders into more than 4 million trades in about 45 minutes. The company lost over $460 million.',
    source: { name: 'U.S. SEC', url: 'https://www.sec.gov/news/press-release/2013-222' },
  },
  'wrong-maths': {
    headline: 'The chip that could not divide',
    year: '1994',
    story:
      'Some Intel Pentium chips got certain divisions slightly wrong. Intel first played it down, then offered to replace them all, and took a $475 million charge.',
    source: { name: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Pentium_FDIV_bug' },
  },
  'phantom-birthday': {
    headline: 'The day that never happened',
    year: '1900',
    story:
      'The year 1900 had no 29 February, but the spreadsheet Lotus 1-2-3 thought it did. Excel copied the mistake to stay compatible, and still has it today.',
    source: {
      name: 'Microsoft',
      url: 'https://learn.microsoft.com/en-us/troubleshoot/microsoft-365-apps/excel/wrongly-assumes-1900-is-leap-year',
    },
  },
  'waiting-room': {
    headline: 'Please wait, the system is busy',
    year: '2013',
    story:
      'On its first day, HealthCare.gov greeted visitors with “the system is busy right now”, pleas to “be patient”, and blank boxes where the security questions should have been.',
    source: {
      name: 'Reuters, via VOA',
      url: 'https://www.voanews.com/a/reu-web-traffic-and-glitches-slow-obamacare-launch/1761411.html',
    },
  },
  'melting-map': {
    headline: 'The map that melted',
    year: '2012',
    story:
      'Apple’s new Maps app showed cars melted into the road. Its chief executive apologised and suggested customers try a rival’s maps while it was fixed.',
    source: { name: 'BBC News', url: 'https://www.bbc.com/news/technology-19760978' },
  },
  placeholder: {
    headline: 'About us: lorem ipsum',
    year: '2026',
    story: 'The film studio Paramount had an “About Us” page filled with placeholder Latin for months.',
    source: {
      name: 'The Hollywood Reporter',
      url: 'https://www.hollywoodreporter.com/business/business-news/paramount-about-us-fake-latin-1236753432/',
    },
  },
};
