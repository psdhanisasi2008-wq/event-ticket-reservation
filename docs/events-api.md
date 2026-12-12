# Event API

All responses use JSON with a `success` boolean and `data` on success.

## Public endpoints

### `GET /api/events`

Returns only published events. Optional query parameters:

- `search` or `q`: case-insensitive search in title and description (maximum 100 characters).
- `category`: `Music`, `Conference`, `Food`, `Sports`, `Comedy`, or `Arts`.
- `date`: events on a UTC calendar date; alternatively use `dateFrom` and/or `dateTo`.
- `page`: positive integer, defaults to `1`.
- `limit`: integer from `1` to `100`, defaults to `12`.
- `sort`: `date` or `createdAt`, defaults to `date`.
- `order`: `asc` or `desc`, defaults to `asc`.

Success response:

```json
{
  "success": true,
  "data": {
    "events": [],
    "pagination": { "page": 1, "limit": 12, "total": 0, "pages": 0 }
  }
}
```

### `GET /api/events/:id`

Returns a published event as `{ "success": true, "data": { "event": {} } }`.
Unpublished and missing events both return `404`.

## Admin endpoints

All `/api/admin/events` endpoints require a JWT bearer token for an admin account.

- `GET /api/admin/events` — list all events, including unpublished ones, paginated.
- `POST /api/admin/events` — create an event.
- `GET /api/admin/events/:id` — retrieve an event.
- `PUT /api/admin/events/:id` — update one or more whitelisted event fields.
- `DELETE /api/admin/events/:id` — delete an event with no bookings. Events that have bookings cannot be deleted; unpublish them instead.

Create/update fields: `title`, `description`, `category`, `image`, `venue`, `city`,
`date`, `time`, `ticketPrice`, `totalTickets`, `availableTickets`, and `published`.
Creation requires title, description, category, venue, city, date, time, ticketPrice,
and totalTickets. `availableTickets` defaults to totalTickets and `published`
defaults to true. Fields such as `_id`, `createdAt`, `updatedAt`, and `__v` are
protected and rejected.

Dates must be future ISO dates or datetimes. Time accepts `HH:mm` or `h:mm AM/PM`.
Prices must be non-negative and ticket capacities must be non-negative integers.
Changing capacity without specifying availability preserves the number of tickets
already reserved.
