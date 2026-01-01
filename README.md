# Happy Birthday Message Service

This is a backend application designed to send personalized "Happy Birthday" messages to users at exactly 9:00 AM in their local timezone. The system is built to be resilient, scalable, and handles users across multiple timezones with precision.

## Features

-   **Timezone-Aware Scheduling:** Messages are scheduled and sent at 9:00 AM on the user's birthday, according to their specific local time.
-   **User Management API:** A simple REST API to create, update, and delete users.
-   **Resilient Message Sending:** Utilizes a background job queue (BullMQ) with automatic retries and exponential backoff to handle external API failures and ensure message delivery.
-   **Persistent Job Queue:** Powered by Redis, the job queue ensures that scheduled messages are not lost even if the service restarts.
-   **Database Migrations:** Schema changes are managed safely through a formal migration process using TypeORM.
-   **Fully Containerized:** The entire application stack (Node.js, PostgreSQL, Redis) is containerized with Docker, allowing for a simple and reproducible setup.

## Tech Stack

-   **Language:** TypeScript
-   **Runtime:** Node.js
-   **Framework:** Express.js
-   **Database:** PostgreSQL
-   **ORM:** TypeORM
-   **Job Queue:** BullMQ with Redis
-   **Containerization:** Docker & Docker Compose
-   **Testing:** Jest

## Prerequisites

Before you begin, ensure you have the following installed on your machine:
-   [Docker](https://www.docker.com/products/docker-desktop/)
-   [Docker Compose](https://docs.docker.com/compose/install/)

## Getting Started

Follow these steps to get the application running on your local machine.

### 1. Clone the Repository

```bash
git clone git@github.com:fadilnatakusumah/happy-birthday.git
cd happy-birthday
```

### 2. Configure Environment Variables

Create a `.env` file by copying the example template. The default values are already configured to work with the Docker Compose setup.

```bash
cp .env.example .env
```

### 3. Build and Run the Application

Use Docker Compose to build the images and start all the services (app, database, and redis) in the background.

```bash
docker-compose up --build -d
```
This command will:
- Build the Docker image for the application.
- Start the Node.js application, PostgreSQL, and Redis containers.
- The API will be available at `http://localhost:3000`.

### 4. Run Database Migrations

After the containers are running, you need to apply the database migrations to set up the required tables.

```bash
docker-compose exec app pnpm migration:run
```

The application is now fully set up and running! The scheduler will automatically start checking for and scheduling birthday messages.

## API Usage

You can interact with the API using a tool like `curl` or Postman.

### Create a User

-   **Endpoint:** `POST /api/user`
-   **Body:**
    ```json
    {
        "firstName": "John",
        "lastName": "Doe",
        "email": "john.doe@example.com",
        "birthday": "1990-08-22",
        "location": "America/New_York"
    }
    ```
-   **Example `curl`:**
    ```bash
    curl -X POST http://localhost:3000/api/user \
    -H "Content-Type: application/json" \
    -d '{
        "firstName": "John",
        "lastName": "Doe",
        "email": "john.doe@example.com",
        "birthday": "1990-08-22",
        "location": "America/New_York"
    }'
    ```

### Update a User

-   **Endpoint:** `PUT /api/user/:id`
-   **Body:** (Include any fields you want to update)
    ```json
    {
        "firstName": "Johnathan",
        "location": "Europe/London"
    }
    ```
-   **Example `curl`:**
    ```bash
    curl -X PUT http://localhost:3000/api/user/your-user-id \
    -H "Content-Type: application/json" \
    -d '{
        "location": "Europe/London"
    }'
    ```

### Delete a User

-   **Endpoint:** `DELETE /api/user/:id`
-   **Example `curl`:**
    ```bash
    curl -X DELETE http://localhost:3000/api/user/your-user-id
    ```

## Running Tests

To run the test suite, execute the following command:

```bash
docker-compose exec app pnpm test
```

This will run all unit and integration tests inside the application container.
