import { render, screen, fireEvent } from '@testing-library/react';
import Button from '../components/ui/Button';
import { ButtonProps } from '../types/ui';

describe('Button', () => {
  const _defaultProps: ButtonProps = {
    variant: 'primary',
    size: 'md',
    className: '',
    disabled: false,
    onClick: () => {},
  };

  it('renders children correctly', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('applies size classes', () => {
    render(<Button size="sm" className="test-size">Click</Button>);
    expect(screen.getByText('Click').className).toContain('btn-sm');
  });

  it('applies variant classes', () => {
    render(<Button variant="secondary" className="test-variant">Click</Button>);
    expect(screen.getByText('Click').className).toContain('btn-secondary');
  });

  it('applies disabled state', () => {
    render(<Button disabled className="test-disabled">Click</Button>);
    expect(screen.getByText('Click').className).toContain('btn-disabled');
    expect(screen.getByText('Click').props.onClick).not.toBeDefined();
  });

  it('calls onClick handler', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click me</Button>);
    fireEvent.click(screen.getByText('Click me'));
    expect(handleClick).toHaveBeenCalled();
  });
});