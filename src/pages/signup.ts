import { el, makeButton, makeField } from '../ui/widgets';
import { framed } from './framed';

/** Sign-up page (pretend form). Validation and waiting-room belong to builders. */
export const signupView = framed('signup', (main) => {
  main.append(el('h1', undefined, 'Sign up'));
  main.append(
    el('p', 'bw-banner', 'This sign-up form is a demonstration. Nothing you type is sent anywhere.'),
    el('p', undefined, 'Join Blimpton today. Membership includes quarterly uptime reports and our newsletter, The Steady Signal.'),
  );
  const form = el('section');
  form.append(
    makeField({ id: 'su-name', label: 'Full name' }),
    makeField({ id: 'su-email', label: 'Email address', type: 'email' }),
    makeField({ id: 'su-dob', label: 'Date of birth', hint: 'Day, month and year.' }),
    makeField({
      id: 'su-q',
      label: 'Security question',
      hint: 'Choose a question only you can answer, and remember your answer carefully.',
    }),
    makeButton('Join Blimpton', 'primary'),
  );
  main.append(form);
});
