import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BookingForm } from '@/components/booking-form';

test('an empty selection shows an error without sending a booking', async () => {
  const reserve = jest.fn();
  render(<BookingForm events={[]} reserve={reserve} clear={jest.fn()} busy={false} success={false}/>);
  await userEvent.click(screen.getByRole('button', {name:'Reserve seat'}));
  expect(screen.getByRole('alert')).toHaveTextContent('Choose an event to reserve a seat.');
  expect(reserve).not.toHaveBeenCalled();
});
