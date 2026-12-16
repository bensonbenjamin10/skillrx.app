import { describe, expect, it } from 'vitest';
import { toolsOf, type ToolModule } from './toolPort';

const AT = { x: 10, y: 20 };
const boom = () => {
  throw new TypeError('bad argument');
};

function failures() {
  const said: string[] = [];
  return { said, fail: (code: string, detail: string) => said.push(`${code} ${detail}`) };
}

describe('the pointer tool port over the device module (R1-167 review M3, L7)', () => {
  it('answers unknown when the build has no module', () => {
    const { said, fail } = failures();
    expect(toolsOf(null, fail).toolAt(AT)).toBe('unknown');
    expect(said).toEqual([]);
  });

  it('installs once and passes the device’s answer on, checked', () => {
    let installs = 0;
    const asked: number[][] = [];
    const module: ToolModule = { install: () => void installs++, toolAt: (x, y, ms) => (asked.push([x, y, ms]), 'stylus') };
    const port = toolsOf(module, failures().fail);
    expect(installs).toBe(1);
    expect(port.toolAt(AT)).toBe('stylus');
    expect(asked[0]!.slice(0, 2)).toEqual([10, 20]);
    expect(toolsOf({ install: () => {}, toolAt: () => 'hoof' }, failures().fail).toolAt(AT)).toBe('unknown');
  });

  it('a failed install answers unknown and never asks the module again', () => {
    const { said, fail } = failures();
    let asked = 0;
    const port = toolsOf({ install: boom, toolAt: () => (asked++, 'stylus') }, fail);
    expect(port.toolAt(AT)).toBe('unknown');
    expect(asked).toBe(0);
    expect(said).toEqual(['READER_PEN_TOOL_INSTALL_FAILED TypeError']);
  });

  it('a throwing toolAt answers unknown, never throws, and is reported once', () => {
    const { said, fail } = failures();
    const port = toolsOf({ install: () => {}, toolAt: boom }, fail);
    expect(port.toolAt(AT)).toBe('unknown');
    expect(port.toolAt(AT)).toBe('unknown');
    expect(said).toEqual(['READER_PEN_TOOL_FAILED TypeError']);
  });
});
