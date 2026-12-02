import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import ReadingForm from '../ReadingForm';

describe('ReadingForm', () => {
  it('renders the glucose reading fields', () => {
    render(<ReadingForm onSubmit={vi.fn()} />);
    expect(screen.getByLabelText(/date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/time slot/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/glucose/i)).toBeInTheDocument();
  });

  it('rejects a value below the allowed range', async () => {
    render(<ReadingForm onSubmit={vi.fn()} />);
    fireEvent.change(screen.getByLabelText(/glucose/i), { target: { value: '20' } });
    fireEvent.click(screen.getByRole('button', { name: /add reading/i }));
    expect(
      await screen.findByText(
        "Glucose value must be between 40 and 600 mg/dL."
      )
    ).toBeInTheDocument();
  });
});
