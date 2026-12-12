# Authentication API

## Register

`POST /api/auth/register`

Request:

```json
{
  "name": "Alex Morgan",
  "email": "alex@example.com",
  "password": "SecurePass123"
}
```

Success:

```json
{
  "success": true,
  "token": "<jwt>",
  "user": {
    "id": "<id>",
    "name": "Alex Morgan",
    "email": "alex@example.com",
    "role": "user",
    "createdAt": "<timestamp>"
  }
}
```

The `role` field is ignored during registration. New accounts always receive the `user` role.

## Login

`POST /api/auth/login`

Request:

```json
{
  "email": "alex@example.com",
  "password": "SecurePass123"
}
```

Success uses the same top-level `success`, `token`, and `user` response format as registration.

## Authenticated Profile

`GET /api/auth/me`

Send `Authorization: Bearer <jwt>`.

Success:

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "<id>",
      "name": "Alex Morgan",
      "email": "alex@example.com",
      "role": "user",
      "createdAt": "<timestamp>"
    }
  }
}
```

## Logout

`POST /api/auth/logout`

Send `Authorization: Bearer <jwt>`. JWT authentication is stateless; logout succeeds only as a client-side instruction. The client must discard the token. The server cannot revoke an already-issued token unless a token revocation store or short-lived rotated tokens are added.

## Admin Authorization

`GET /api/admin` requires an authenticated account with the `admin` role.

Authentication tokens expire according to `JWT_EXPIRES_IN` and verify against `JWT_SECRET`. Use a strong, private secret in deployed environments.
