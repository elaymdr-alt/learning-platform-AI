import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Tabs, TabsContent, TabsList, TabsTrigger } from './Tabs.js';

/**
 * The three panels SettingsPage actually uses, kept deliberately dull: this is a
 * test of the tab *mechanics*, and a fixture rich enough to distract would hide
 * a regression in the wiring behind a data-dependent failure.
 */
function renderTabs(value?: string, onValueChange?: (value: string) => void): void {
  render(
    <Tabs value={value} onValueChange={onValueChange} defaultValue="appearance">
      <TabsList>
        <TabsTrigger value="appearance">Appearance</TabsTrigger>
        <TabsTrigger value="account">Account</TabsTrigger>
      </TabsList>
      <TabsContent value="appearance">Appearance panel</TabsContent>
      <TabsContent value="account">Account panel</TabsContent>
    </Tabs>,
  );
}

describe('Tabs', () => {
  it('exposes the triggers as tabs and names the tablist for a screen reader', () => {
    renderTabs();

    expect(screen.getByRole('tablist')).toBeInTheDocument();
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual(['Appearance', 'Account']);
  });

  it('opens on defaultValue and shows only that panel', () => {
    renderTabs();

    expect(screen.getByRole('tab', { name: 'Appearance' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveAccessibleName('Appearance');
    // Unselected panels are not merely hidden — their children never mount, so
    // a screen reader cannot reach text belonging to another tab.
    expect(screen.queryByText('Account panel')).not.toBeInTheDocument();
  });

  it('moves the selection and its panel when uncontrolled', async () => {
    renderTabs();

    await userEvent.click(screen.getByRole('tab', { name: 'Account' }));

    expect(screen.getByRole('tab', { name: 'Account' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveAccessibleName('Account');
    expect(screen.getByText('Account panel')).toBeInTheDocument();
    expect(screen.queryByText('Appearance panel')).not.toBeInTheDocument();
  });

  it('reports the next value and stays put when controlled', async () => {
    // The point of the controlled mode: `value` is the source of truth, so the
    // component asks the owner to move and never moves on its own.
    const onValueChange = vi.fn();
    renderTabs('appearance', onValueChange);

    await userEvent.click(screen.getByRole('tab', { name: 'Account' }));

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('account');
    expect(screen.getByRole('tab', { name: 'Appearance' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.queryByText('Account panel')).not.toBeInTheDocument();
  });

  it('links each trigger to its panel in both directions', () => {
    renderTabs();

    const trigger = screen.getByRole('tab', { name: 'Account' });
    const panelId = trigger.getAttribute('aria-controls');

    // `aria-labelledby` on the panel is what gives it an accessible name, so a
    // screen reader announces "Account, tab panel" rather than an unlabelled region.
    expect(panelId).toBe('tab-account');
    // Find the panel by its ID since it's hidden (default is 'appearance')
    const panel = panelId === null ? null : document.getElementById(panelId);
    expect(panel).toBeInTheDocument();
    expect(panel).toHaveAttribute('aria-labelledby', trigger.id);
  });

  it('ignores an empty value, which would blank every panel at once', async () => {
    render(
      <Tabs defaultValue="appearance">
        <TabsTrigger value="">Empty</TabsTrigger>
        <TabsContent value="appearance">Appearance panel</TabsContent>
      </Tabs>,
    );

    await userEvent.click(screen.getByRole('tab', { name: 'Empty' }));

    // No guard here and the open panel disappears, leaving the section blank
    // with no way back: a control with no `value` should not be clickable at all.
    expect(screen.getByRole('tabpanel')).toBeVisible();
  });

  it('lets a caller override the selected state per trigger and panel', () => {
    // `selected` wins over the context. SettingsPage does not use it, but the
    // escape hatch is part of the API and must not silently rot.
    render(
      <Tabs value="appearance">
        <TabsList>
          <TabsTrigger value="account" selected>
            Forced
          </TabsTrigger>
        </TabsList>
        <TabsContent value="account" selected>
          Forced panel
        </TabsContent>
      </Tabs>,
    );

    expect(screen.getByRole('tab', { name: 'Forced' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Forced panel');
  });

  it('refuses to render a trigger or a panel outside a Tabs', () => {
    // Silently rendering would produce tabs that can never be selected and a
    // panel that can never be reached — failing loudly points at the cause.
    expect(() => render(<TabsTrigger value="a">Orphan</TabsTrigger>)).toThrow(
      'TabsTrigger must be used within Tabs',
    );
    expect(() =>
      render(
        <TabsContent value="a">
          Orphan
        </TabsContent>,
      ),
    ).toThrow('TabsContent must be used within Tabs');
  });
});
