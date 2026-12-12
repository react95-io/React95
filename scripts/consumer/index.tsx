import { Button, Frame, type ButtonProps } from '../../dist/index';

const buttonProps: ButtonProps = {
  variant: 'raised',
  size: 'md',
  children: 'OK'
};

export function ConsumerDemo() {
  return (
    <Frame variant="window">
      <Button {...buttonProps}>OK</Button>
    </Frame>
  );
}
