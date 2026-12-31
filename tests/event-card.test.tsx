import { render, screen } from '@testing-library/react';
import { EventCard } from '@/components/event-card';
import { events } from '@/lib/catalogue';

test('a resource card shows the available count and sold-out state', () => {
  const event = events[0];
  const {rerender} = render(<EventCard event={{...event, seatsAvailable: 3}}/>);
  expect(screen.getByText('3 seats left')).toBeInTheDocument();
  expect(screen.getByRole('link')).toHaveAttribute('href', '/resources/' + event.id);
  rerender(<EventCard event={{...event, seatsAvailable: 0}}/>);
  expect(screen.getByText('Sold out')).toBeInTheDocument();
  expect(screen.queryByText('3 seats left')).not.toBeInTheDocument();
});
