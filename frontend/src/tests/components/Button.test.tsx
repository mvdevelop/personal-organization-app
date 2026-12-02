import { render, screen, fireEvent } from '@testing-library/react';
import Button from '../../components/ui/Button';
import { ButtonProps } from '../../types/ui';

describe('Button', () => {
  const defaultProps: ButtonProps = {
    variant: 'primary',
    size: 'md',
    className: '',
    disabled: false,
    onClick: () => {},
  };

  it('renders children correctly', () => {
    render(<Button {...defaultProps}>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('applies size classes', () => {
    const { container } = render(<Button {...defaultProps} size="sm">Click</Button>);
    const button = container.querySelector('button');
    expect(button).toBeInTheDocument();
    expect(button?.className).toContain('text-xs');
  });

  it('applies variant classes', () => {
    const { container } = render(<Button {...defaultProps} variant="secondary">Click</Button>);
    const button = container.querySelector('button');
    expect(button).toBeInTheDocument();
    expect(button?.className).toContain('btn-outline');
  });

  it('applies disabled state', () => {
    render(<Button {...defaultProps} disabled>Click</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('calls onClick handler', () => {
    const handleClick = vi.fn();
    render(<Button {...defaultProps} onClick={handleClick}>Click me</Button>);
    fireEvent.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalled();
  });
});
