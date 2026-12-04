import { Children, isValidElement } from 'react';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { CATALOG } from '../../guidance/catalog';
import { freshGuidance } from '../../guidance/types';
import { GoalPathway } from './GoalPathway';

function radioInputs(node: ReactNode): { value: string; checked: boolean; onChange: () => void }[] {
  const found: { value: string; checked: boolean; onChange: () => void }[] = [];
  Children.forEach(node, (child) => {
    if (
      !isValidElement<{
        children?: ReactNode;
        type?: string;
        value: string;
        checked: boolean;
        onChange: () => void;
      }>(child)
    )
      return;
    if (child.type === 'input' && child.props.type === 'radio') found.push(child.props);
    if (child.props.children) found.push(...radioInputs(child.props.children));
  });
  return found;
}

describe('GoalPathway', () => {
  it('shows qualifications, sources and full durations for every alternative', () => {
    const career = CATALOG[0];
    const html = renderToStaticMarkup(
      <GoalPathway career={career} profile={freshGuidance()} onSelectRoute={vi.fn()} />
    );
    for (const route of career.routes) {
      expect(html).toContain(route.source.url);
      expect(html).toContain(route.duration);
    }
    expect(html).toContain('<fieldset');
    expect(html).toContain('<legend');
    expect(html).toContain('Choose an education route');
    expect(html).toContain('not equivalent professional licences');
    expect(html).toContain('not an admission decision');
    expect(html).toContain('do not replace required academic study');
    expect(html).toContain('rel="noopener noreferrer"');
  });

  it('marks the chosen alternative and delegates persistence to context callback', () => {
    const career = CATALOG.find((item) => item.routes.length >= 2)!;
    const route = career.routes[1];
    const select = vi.fn();
    const element = GoalPathway({
      career,
      profile: freshGuidance(),
      routeId: route.id,
      onSelectRoute: select,
    });
    const inputs = radioInputs(element);
    expect(inputs).toHaveLength(career.routes.length);
    expect(inputs.filter((input) => input.checked).map((input) => input.value)).toEqual([route.id]);
    inputs[0].onChange();
    expect(select).toHaveBeenCalledExactlyOnceWith(career.routes[0].id);
  });

  it('falls back to the first valid route for a stale saved route id', () => {
    const career = CATALOG[0];
    const inputs = radioInputs(
      GoalPathway({
        career,
        profile: freshGuidance(),
        routeId: 'deleted-route',
        onSelectRoute: vi.fn(),
      })
    );
    expect(inputs.filter((input) => input.checked).map((input) => input.value)).toEqual([
      career.routes[0].id,
    ]);
  });

  it('offers real navigation actions when a navigator is supplied', () => {
    const html = renderToStaticMarkup(
      <GoalPathway
        career={CATALOG[0]}
        profile={freshGuidance()}
        onSelectRoute={vi.fn()}
        onNavigate={vi.fn()}
      />
    );
    expect(html).toContain('Start core learning');
    expect(html).toContain('Explore project practice');
    expect(html).toContain('Explore opportunity directories');
  });
});
