import { fireEvent, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';

import { renderWithTheme } from '../../test/utils';
import { blockSizes } from '../common/utils';

import { Button } from './Button';

const defaultProps = {
  children: 'click me'
};

describe('<Button />', () => {
  it('should render button', () => {
    const { getByRole } = render(<Button {...defaultProps} />);
    const button = getByRole('button');

    expect(button).toBeInTheDocument();
    expect(button.tagName).toBe('BUTTON');
  });

  it('should handle different types', () => {
    const { getByRole } = render(<Button {...defaultProps} type='submit' />);
    const button = getByRole('button');

    expect(button).toHaveAttribute('type', 'submit');
  });

  it('should handle click properly', async () => {
    const onButtonClick = vi.fn();
    const user = userEvent.setup();
    const { getByRole } = render(
      <Button {...defaultProps} type='button' onClick={onButtonClick} />
    );
    const button = getByRole('button');

    await user.click(button);

    expect(onButtonClick).toHaveBeenCalled();
  });

  it('should handle disabled for all variants', () => {
    // jsdom resolves no CSS variables, so the concrete colours and shadows are
    // verified in R95-10's browser cases.
    const { getByRole, rerender } = renderWithTheme(
      <Button {...defaultProps} disabled />
    );

    expect(getByRole('button')).toBeDisabled();
    expect(getByRole('button')).toHaveClass('text-disabled');

    for (const variant of ['default', 'raised', 'thin', 'menu'] as const) {
      rerender(<Button {...defaultProps} variant={variant} disabled />);

      expect(getByRole('button')).toBeDisabled();
      expect(getByRole('button')).toHaveClass('text-disabled');
      expect(getByRole('button')).toHaveClass('bg-material');
    }

    rerender(<Button {...defaultProps} variant='flat' disabled />);

    expect(getByRole('button')).toBeDisabled();
    expect(getByRole('button')).toHaveClass('text-disabled');
    expect(getByRole('button')).toHaveClass('bg-canvas');
  });

  it('should handle fullWidth prop', () => {
    const { getByRole, rerender } = render(
      <Button {...defaultProps} fullWidth />
    );
    const button = getByRole('button');

    expect(button).toHaveClass('w-full');

    rerender(<Button {...defaultProps} fullWidth={false} />);

    expect(button).not.toHaveClass('w-full');
  });

  it('should handle button sizes properly', () => {
    const { getByRole, rerender } = renderWithTheme(
      <Button {...defaultProps} size='sm' />
    );

    expect(getByRole('button')).toHaveClass(`h-[${blockSizes.sm}]`);

    rerender(<Button {...defaultProps} size='lg' />);

    expect(getByRole('button')).toHaveClass(`h-[${blockSizes.lg}]`);
  });

  it('should handle square prop', () => {
    const { getByRole } = renderWithTheme(
      <Button {...defaultProps} square size='md' />
    );
    const button = getByRole('button');

    // The square variant keeps the variant's horizontal padding today; that
    // padding difference is tracked in R95-10.
    expect(button).toHaveClass(`w-[${blockSizes.md}]`);
  });

  it('should render children', () => {
    const { getByRole } = render(<Button {...defaultProps} />);
    const button = getByRole('button');

    expect(button.innerHTML).toBe('click me');
  });

  describe('prop: disabled', () => {
    it('should render disabled', () => {
      const { getByRole } = renderWithTheme(<Button {...defaultProps} disabled />);
      const button = getByRole('button');

      expect(button).toBeDisabled();
    });
    it('should not fire click when disabled', () => {
      const onButtonClick = vi.fn();
      const { getByRole } = render(
        <Button
          {...defaultProps}
          type='button'
          disabled
          onClick={onButtonClick}
        />
      );
      const button = getByRole('button');

      fireEvent.click(button);

      expect(onButtonClick).not.toHaveBeenCalled();
    });
  });
});
