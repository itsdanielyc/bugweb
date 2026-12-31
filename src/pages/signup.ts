import { createWaitingRoom, makeSecurityQuestion } from '../bugs/waiting-room';
import { makePhantomBirthday, type PhantomBirthday } from '../bugs/phantom-birthday';
import { el, makeButton, makeField } from '../ui/widgets';
import { framed } from './framed';

/**
 * Sign-up page (pretend form). Name, email and security question are
 * optional and never stored. An impossible birthday is congratulated,
 * then the endless waiting room takes the form's place.
 */
export const signupView = framed('signup', (main, context) => {
  main.append(el('h1', undefined, 'Sign up'));
  main.append(
    el('p', 'bw-banner', 'This sign-up form is a demonstration. Nothing you type is sent anywhere.'),
    el(
      'p',
      undefined,
      'Join Blimpton today. Membership includes quarterly uptime reports and our newsletter, The Steady Signal.',
    ),
  );

  const status = el('p', 'bw-banner');
  status.setAttribute('role', 'status');
  status.hidden = true;
  const stage = el('div');
  main.append(status, stage);

  let cleanupStage: (() => void) | undefined;
  let acceptTimer: number | undefined;

  const showStatus = (text: string) => {
    status.textContent = text;
    status.hidden = false;
  };

  const clearStage = () => {
    cleanupStage?.();
    cleanupStage = undefined;
    stage.replaceChildren();
  };

  const showWaitingRoom = () => {
    clearStage();
    const roomCleanup = createWaitingRoom(() => {
      showStatus(
        'You have left the waiting room. Your ticket has been politely retired, ' +
          'and the form is ready whenever you are.',
      );
      showForm(true);
    })(stage, context);
    cleanupStage = typeof roomCleanup === 'function' ? roomCleanup : undefined;
    const heading = stage.querySelector<HTMLElement>('h2');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus();
    }
  };

  const showForm = (focusFirst: boolean) => {
    clearStage();
    const form = el('section');

    const nameField = makeField({ id: 'su-name', label: 'Full name' });
    const nameInput = nameField.querySelector<HTMLInputElement>('input')!;
    nameInput.autocomplete = 'off';

    const emailField = makeField({ id: 'su-email', label: 'Email address', type: 'email' });
    emailField.querySelector<HTMLInputElement>('input')!.autocomplete = 'off';

    const phantom: PhantomBirthday = makePhantomBirthday({
      progress: context.progress,
      onAccept: (birthday) => {
        if (acceptTimer !== undefined) return;
        showStatus(
          `Happy birthday! ${birthday.formatted} never happened, and you were born on a ${birthday.weekday}. ` +
            'Welcome to Blimpton Reliability Systems.',
        );
        context.say('Congratulations on an excellent birthday. Please take a ticket.');
        acceptTimer = window.setTimeout(() => {
          acceptTimer = undefined;
          showWaitingRoom();
        }, 900);
      },
    });

    const join = makeButton('Join Blimpton', 'primary');
    join.addEventListener('click', () => {
      phantom.submit();
    });

    form.append(nameField, emailField, phantom.node, makeSecurityQuestion(), join);
    stage.append(form);
    cleanupStage = phantom.cleanup;
    if (focusFirst) nameInput.focus();
  };

  showForm(false);

  return () => {
    if (acceptTimer !== undefined) window.clearTimeout(acceptTimer);
    clearStage();
  };
});
