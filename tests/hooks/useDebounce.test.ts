import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { useDebounce } from '../../src/core/utils/useDebounce';

describe('useDebounce Hook Tests', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('debounces value changes according to delay', () => {
    let debouncedVal: string = '';

    const TestComponent = ({ value }: { value: string }) => {
      debouncedVal = useDebounce(value, 300);
      return null;
    };

    let testRenderer: renderer.ReactTestRenderer;

    act(() => {
      testRenderer = renderer.create(React.createElement(TestComponent, { value: 'Ashwa' }) as any);
    });

    expect(debouncedVal).toBe('Ashwa');

    // Update prop
    act(() => {
      testRenderer.update(React.createElement(TestComponent, { value: 'Ashwagandha' }) as any);
    });

    // Before timer ends, value should remain the old one
    expect(debouncedVal).toBe('Ashwa');

    // Fast-forward timer by 300ms
    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(debouncedVal).toBe('Ashwagandha');
  });
});
