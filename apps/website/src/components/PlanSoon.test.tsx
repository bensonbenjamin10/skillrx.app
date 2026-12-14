import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PlanSoon } from './PlanSoon';

const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

describe('"not open yet"', () => {
  it('offers only the open specialty while the waitlist is off', () => {
    const t = text(renderToStaticMarkup(<PlanSoon name="General Surgery" short="Surgery" open="General Medicine" onOpen={() => {}} waitFor={null} />));
    expect(t).toContain('General Surgery isn’t open yet.');
    expect(t).toContain('Plan General Medicine instead');
    expect(t).not.toContain('Tell me when it opens');
  });
  it('leads with "Tell me when it opens" when it is on, and asks for nothing until it is pressed', () => {
    const html = renderToStaticMarkup(<PlanSoon name="General Surgery" short="Surgery" open="General Medicine" onOpen={() => {}} waitFor="general-surgery" />);
    expect(text(html)).toContain('Tell me when it opens');
    expect(text(html)).toContain('Plan General Medicine instead');
    expect(html).not.toContain('<input');
  });
});
