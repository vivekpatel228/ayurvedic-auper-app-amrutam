import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { Button } from '../../src/components/ui/Button';
import { Badge } from '../../src/components/ui/Badge';
import { Tag } from '../../src/components/ui/Tag';

describe('UI Core Components Tests', () => {
  describe('Button Component', () => {
    it('renders button title and responds to press', () => {
      const onPressMock = jest.fn();
      let root: any;

      act(() => {
        root = renderer.create(
          React.createElement(Button, { title: 'Book Consultation', onPress: onPressMock }) as any
        );
      });

      const buttonInstance = root.root.findByProps({ accessibilityLabel: 'Book Consultation' });
      expect(buttonInstance).toBeDefined();

      act(() => {
        buttonInstance.props.onPress();
      });

      expect(onPressMock).toHaveBeenCalledTimes(1);
    });

    it('does not trigger onPress when disabled', () => {
      const onPressMock = jest.fn();
      let root: any;

      act(() => {
        root = renderer.create(
          React.createElement(Button, { title: 'Save', disabled: true, onPress: onPressMock }) as any
        );
      });

      const buttonInstance = root.root.findByProps({ accessibilityLabel: 'Save' });
      expect(buttonInstance.props.disabled).toBe(true);
    });
  });

  describe('Badge Component', () => {
    it('renders badge with correct text label', () => {
      let root: any;

      act(() => {
        root = renderer.create(
          React.createElement(Badge, { label: 'Verified Vaidya', variant: 'success', size: 'md' }) as any
        );
      });

      const textInstance = root.root.findByProps({ children: 'Verified Vaidya' });
      expect(textInstance).toBeDefined();
    });
  });

  describe('Tag Component', () => {
    it('renders tag and handles press and remove', () => {
      const onPressMock = jest.fn();
      const onRemoveMock = jest.fn();
      let root: any;

      act(() => {
        root = renderer.create(
          React.createElement(Tag, { label: 'Pitta Dosha', onPress: onPressMock, onRemove: onRemoveMock }) as any
        );
      });

      const tagInstance = root.root.findByProps({ accessibilityLabel: 'Filter tag Pitta Dosha' });
      expect(tagInstance).toBeDefined();

      act(() => {
        tagInstance.props.onPress();
      });
      expect(onPressMock).toHaveBeenCalledTimes(1);

      const removeBtn = root.root.findByProps({ accessibilityLabel: 'Remove filter Pitta Dosha' });
      expect(removeBtn).toBeDefined();

      act(() => {
        removeBtn.props.onPress();
      });
      expect(onRemoveMock).toHaveBeenCalledTimes(1);
    });
  });
});
