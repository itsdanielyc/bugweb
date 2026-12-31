import { meltingMap } from '../bugs/melting-map';
import { el, makeButton, makeField } from '../ui/widgets';
import { framed } from './framed';

/** Contact page with the (melting) map. Nothing typed here is ever sent. */
export const contactView = framed('contact', (main, context) => {
  main.append(el('h1', undefined, 'Contact us'));
  main.append(
    el('p', 'bw-banner', 'This contact form is a demonstration. Messages are not sent anywhere.'),
    el('p', undefined, 'Visit our office, write to us, or use the form below. We reply within two working days.'),
  );

  const mapSlot = el('div');
  main.append(mapSlot);
  const cleanupMap = meltingMap(mapSlot, context);

  main.append(
    el('p', undefined, 'Blimpton Reliability Systems Ltd, Unit 4, Uptime Yard. Follow the red route on the map.'),
    el('h2', undefined, 'Send us a message'),
  );

  const nameField = makeField({ id: 'ct-name', label: 'Your name' });
  const nameInput = nameField.querySelector<HTMLInputElement>('input')!;
  nameInput.autocomplete = 'off';
  const messageField = makeField({ id: 'ct-msg', label: 'Message' });
  const messageInput = messageField.querySelector<HTMLInputElement>('input')!;
  messageInput.autocomplete = 'off';

  const status = el('p', 'bw-banner');
  status.setAttribute('role', 'status');
  status.hidden = true;

  const send = makeButton('Send message', 'primary');
  send.addEventListener('click', () => {
    nameInput.value = '';
    messageInput.value = '';
    status.textContent =
      'Thank you. Your message has been confidently received and filed nowhere: ' +
      'nothing was sent, and this demonstration form has now forgotten it completely.';
    status.hidden = false;
  });

  main.append(nameField, messageField, send, status);
  return cleanupMap;
});
