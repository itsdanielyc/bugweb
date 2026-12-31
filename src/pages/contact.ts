import { makeMeltedMap } from '../ui/states';
import { el, makeButton, makeField } from '../ui/widgets';
import { framed } from './framed';

/** Contact page with the (melting) map. Map animation belongs to builders. */
export const contactView = framed('contact', (main) => {
  main.append(el('h1', undefined, 'Contact us'));
  main.append(
    el('p', 'bw-banner', 'This contact form is a demonstration. Messages are not sent anywhere.'),
    el('p', undefined, 'Visit our office, write to us, or use the form below. We reply within two working days.'),
    makeMeltedMap(),
    el('p', undefined, 'Blimpton Reliability Systems Ltd, Unit 4, Uptime Yard. Follow the red route on the map.'),
    el('h2', undefined, 'Send us a message'),
    makeField({ id: 'ct-name', label: 'Your name' }),
    makeField({ id: 'ct-msg', label: 'Message' }),
    makeButton('Send message', 'primary'),
  );
});
