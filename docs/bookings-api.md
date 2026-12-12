# Reservation API

Reservations do not collect payment. A successful response represents a ticket
reservation with status `reserved`, not a paid order.

All user endpoints require `Authorization: Bearer <JWT>`.

## Reserve tickets

`POST /api/bookings`

```json
{ "eventId": "<event ObjectId>", "quantity": 2 }
```

Returns `201` with `{ "success": true, "data": { "booking": {} } }`. Only a
published, not-yet-started event with sufficient availability can be reserved.
The server calculates `totalAmount` from the event's current ticket price.

## User bookings

- `GET /api/bookings/my?page=1&limit=12` lists the authenticated user's bookings.
- `GET /api/bookings/:id` retrieves one of that user's bookings. A booking owned
  by another user is returned as `404`.
- `POST /api/bookings/:id/cancel` cancels an eligible booking.

Cancellation returns the booking with `status: "cancelled"` and `cancelledAt`.
Cancellation is unavailable once the event has started.

## Admin bookings

Admin JWT required:

- `GET /api/admin/bookings?page=1&limit=12&status=reserved&eventId=<id>`
- `GET /api/admin/bookings/:id`

Supported `status` values are `reserved` and `cancelled`. Responses include
booking, event, and minimal user identity information. These endpoints are
read-only.
