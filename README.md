# NestJS Users and Courses API

Simple REST CRUD API using NestJS and in-memory JavaScript objects.

## Run

```bash
npm install
npm run start:dev
```

The application listens on `http://localhost:4000`.

## Endpoints

| Method | Route |
| --- | --- |
| `GET` | `/` |
| `POST` | `/users` |
| `GET` | `/users` |
| `GET` | `/users/:id` |
| `PATCH` | `/users/:id` |
| `DELETE` | `/users/:id` |
| `POST` | `/courses` |
| `GET` | `/courses` |
| `GET` | `/courses/:id` |
| `PATCH` | `/courses/:id` |
| `DELETE` | `/courses/:id` |

User body:

```json
{
  "firstName": "Ada",
  "lastName": "Lovelace",
  "age": 36,
  "password": "secret",
  "email": "ada@example.com",
  "courses": [1]
}
```

Course body:

```json
{
  "name": "NestJS",
  "grade": 95,
  "students": [1]
}
```

DTO validation uses `class-validator`, transformation uses
`class-transformer`, and the application uses a global `ValidationPipe`.
Emails are unique and IDs increment while the process is running.

## Provider Examples

`AppModule` contains simple examples based on the
[Nest custom providers documentation](https://docs.nestjs.com/fundamentals/custom-providers):

- `useValue` provides the application name.
- `useClass` provides a message formatter.
- `useFactory` builds the root endpoint message from those providers.

User and course data are stored directly in each service as
`Record<number, User>` and `Record<number, Course>`. Data resets on restart.
