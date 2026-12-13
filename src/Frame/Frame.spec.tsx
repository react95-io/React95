import { render } from '@testing-library/react';
import React from 'react';

import { Frame } from './Frame';

describe('<Frame />', () => {
  it('should render frame', () => {
    const { container } = render(<Frame />);
    const frame = container.firstElementChild;

    expect(frame).toBeInTheDocument();
  });

  it('should render custom styles', () => {
    const { container } = render(
      <Frame style={{ backgroundColor: 'papayawhip' }} />
    );
    const frame = container.firstElementChild;

    expect(frame).toHaveAttribute('style', 'background-color: papayawhip;');
  });

  it('should render children', async () => {
    const { findByText } = render(
      <Frame>
        <span>Cool frame</span>
      </Frame>
    );
    const content = await findByText(/cool frame/i);

    expect(content).toBeInTheDocument();
  });

  it('should render custom props', () => {
    const customProps = { title: 'frame' };
    const { container } = render(<Frame {...customProps} />);
    const frame = container.firstElementChild;

    expect(frame).toHaveAttribute('title', 'frame');
  });

  it('should render variant and shadow as classes', () => {
    const { container, rerender } = render(<Frame />);
    const frame = container.firstElementChild;

    expect(frame).toHaveClass('border-window');

    rerender(<Frame variant='button' />);

    expect(frame).toHaveClass('border-raised');

    rerender(<Frame variant='field' shadow />);

    expect(frame).toHaveClass('border-field');
    expect(frame).toHaveClass('bg-canvas');
    expect(frame).toHaveClass('shadow-tooltip');
  });

  it('should render a custom element', () => {
    const { container } = render(<Frame as='section' />);
    const frame = container.firstElementChild;

    expect(frame?.tagName).toBe('SECTION');
  });
});
