import { fireEvent, render, waitFor } from '@solidjs/testing-library';
import { afterEach, describe, expect, it } from 'vitest';

import { copy } from 'panel/__tests__/helpers/copy';
import intl from 'panel/common/intl';
import { Form } from 'panel/login/Login/Form';
import { byViewportWidth, mockMatchMedia } from 'panel/__tests__/helpers/matchMedia';

/** Applies a theme the way `setUITheme` does, through the `<html>` attribute. */
const applyTheme = (theme: 'light' | 'dark') => {
    document.documentElement.dataset.theme = theme;
};

/**
 * Renders the form and returns the class list of the wrapper that carries the
 * `onCard` styling around the field with `id`.
 */
const renderForm = () => {
    const { container } = render(() => <Form onSubmit={() => {}} />);

    return (id: string) => container.querySelector(`#${id}`)?.parentElement?.className ?? '';
};

const renderFormElement = () => {
    const { container } = render(() => <Form onSubmit={() => {}} />);

    return container.querySelector('form') as HTMLFormElement;
};

const submitEmptyForm = (form: HTMLFormElement) => {
    fireEvent.submit(form);
};

afterEach(async () => {
    await intl.changeLanguage('en');
});

describe('Login form fields', () => {
    it('drops the card styling on mobile', () => {
        mockMatchMedia(byViewportWidth(360));
        applyTheme('dark');
        const fieldClass = renderForm();

        expect(fieldClass('username')).not.toContain('onCard');
        expect(fieldClass('password')).not.toContain('onCard');
    });

    it('uses the card styling from the tablet breakpoint up in the dark theme', () => {
        mockMatchMedia(byViewportWidth(1024));
        applyTheme('dark');
        const fieldClass = renderForm();

        expect(fieldClass('username')).toContain('onCard');
        expect(fieldClass('password')).toContain('onCard');
    });

    it('drops the card styling in the light theme', () => {
        mockMatchMedia(byViewportWidth(1024));
        applyTheme('light');
        const fieldClass = renderForm();

        expect(fieldClass('username')).not.toContain('onCard');
        expect(fieldClass('password')).not.toContain('onCard');
    });

    it('follows the viewport when it is resized', () => {
        const matchMedia = mockMatchMedia(byViewportWidth(360));
        applyTheme('dark');
        const fieldClass = renderForm();

        matchMedia.set(byViewportWidth(1024));

        expect(fieldClass('username')).toContain('onCard');
        expect(fieldClass('password')).toContain('onCard');
    });

    it('follows the theme when it changes', async () => {
        mockMatchMedia(byViewportWidth(1024));
        applyTheme('light');
        const fieldClass = renderForm();

        expect(fieldClass('username')).not.toContain('onCard');

        applyTheme('dark');

        // MutationObserver callbacks are queued, so the update is not synchronous.
        await waitFor(() => expect(fieldClass('username')).toContain('onCard'));
        expect(fieldClass('password')).toContain('onCard');
    });

    it('disables spellcheck and browser text aids on the username field', () => {
        renderForm();

        const username = document.querySelector('#username');

        expect(username).toHaveAttribute('spellcheck', 'false');
        expect(username).toHaveAttribute('autocorrect', 'off');
        expect(username).toHaveAttribute('autocapitalize', 'none');
    });

    it('treats a whitespace-only username as empty', async () => {
        const form = renderFormElement();
        const username = form.querySelector('#username') as HTMLInputElement;

        fireEvent.input(username, { target: { value: '   ' } });

        await waitFor(() => {
            expect(form.textContent).toContain(copy('form_error_required'));
        });
    });

    it('shows the required-field error in the active language', async () => {
        const form = renderFormElement();

        // The form mounts with the base locale; the active locale arrives later.
        await intl.changeLanguage('zh-cn');
        submitEmptyForm(form);

        const localizedMessage = intl.getMessage('form_error_required');
        expect(localizedMessage).not.toBe(copy('form_error_required'));

        await waitFor(() => {
            expect(form.textContent).toContain(localizedMessage);
        });
        expect(form.textContent).not.toContain(copy('form_error_required'));
    });
});
