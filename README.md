# Homework 10.1 · Mongo Shell


## Overview

A Mongo Shell exercise covering database and collection management,
CRUD operations, projections, aggregation pipelines, unique indexes
and query execution plans.

This project implements the assignment published in the LMS for
Lesson 69. It complements Homework 10, which covers MongoDB
refactoring with Mongoose.

All mandatory and optional tasks are implemented.

## Demo

[Express Studio E10.1 — GitHub Pages](https://andrii-dolzhenko.github.io/express-homework-10.1-mongo-shell/)

A responsive, static demonstration of the verified Mongo Shell
homework results, following the Express Studio design system.

The preview includes:

- Initial and final student datasets.
- CRUD operation results.
- Aggregation statistics.
- Index execution plan comparison.
- Quality assurance results.
- Original Mongo Shell execution evidence.
- Light and dark themes with localStorage persistence.
- Smooth anchor navigation with reduced-motion support.

GitHub Pages displays captured execution results only.
No database connection or live MongoDB operations are performed
in the browser.

### Local preview

Run a static HTTP server from the project directory:

    python3 -m http.server 8080 --bind 127.0.0.1

Open http://127.0.0.1:8080/ in your browser.

MongoDB and Express are not required for the static preview.

## Technologies

- MongoDB 8.0
- Mongo Shell (mongosh 2.14.3)
- JavaScript
- Docker (optional execution environment)

No npm packages or application dependencies are required.

## Project structure

```text
express-homework-10.1-mongo-shell/
├── .gitignore
├── README.md
├── index.html
├── assets/
│   ├── css/
│   │   └── styles.css
│   ├── js/
│   │   └── main.js
│   └── favicon.svg
├── studentDB.assignments.mongosh.js
├── reset.mongosh.js
└── results/
    ├── execution-output.txt
    ├── protection-output.txt
    └── repeatability-output.txt
```

## Database

- Database: `studentDB`
- Collection: `assignments`

Each document contains the following fields:

| Field | Type | Description |
|---|---|---|
| _id | ObjectId | MongoDB document identifier |
| name | String | Student name |
| subject | String | Academic subject |
| score | Number | Student score |

## Initial dataset

| Name | Subject | Score |
|---|---|---:|
| Alice Morgan | JavaScript | 92 |
| Andrew Miller | JavaScript | 78 |
| Emma Wilson | Databases | 84 |
| Daniel Brown | Databases | 68 |
| Sophia Davis | Networks | 75 |

All records are fictional educational data.

## Requirements coverage

| Task | Implementation | Status |
|---|---|---|
| 1.1 | Select studentDB | PASS |
| 1.2 | Create assignments collection | PASS |
| 1.3 | Insert five documents using insertMany() | PASS |
| 1.4 | Find students with score greater than 80 | PASS |
| 1.5 | Increase a student's score by 5 using $inc | PASS |
| 1.6 | Delete the student with the lowest score | PASS |
| 1.7 | Project only name and score | PASS |
| 2.1 | Calculate average scores by subject | PASS |
| 2.2 | Filter subjects with average score above 75 | PASS |
| 3.1 | Create a unique index on name | PASS |
| 3.2 | Find names starting with A | PASS |
| 3.3 | Compare query plans before and after indexing | PASS |

## Running locally

A running MongoDB instance and mongosh are required.

Clone the repository:

```sh
git clone https://github.com/andrii-dolzhenko/express-homework-10.1-mongo-shell.git
cd express-homework-10.1-mongo-shell
```

Run the exercise against a dedicated local development instance:

```sh
mongosh "mongodb://127.0.0.1:27017" --quiet --norc \
  --file studentDB.assignments.mongosh.js
```

The script creates the collection, inserts sample records,
performs all operations and validates the results.

Expected final message:

```text
HOMEWORK 10.1: ALL REQUIREMENTS PASSED
```

## Running with Docker

Alternatively, start a dedicated MongoDB container:

```sh
docker run -d --name hw10-1-mongo mongo:8.0
```

Check whether MongoDB is ready:

```sh
docker exec hw10-1-mongo mongosh --quiet \
  --eval 'db.adminCommand({ ping: 1 })'
```

If MongoDB is still starting, repeat the readiness check
until the command returns `ok: 1`.

Run the exercise:

```sh
docker exec -i hw10-1-mongo mongosh --quiet --norc \
  --file /dev/stdin < studentDB.assignments.mongosh.js
```

The container does not publish the MongoDB port to the host.
This configuration is intended for local coursework only.

To stop the container:

```sh
docker stop hw10-1-mongo
```

To restart the existing container:

```sh
docker start hw10-1-mongo
```

## Repeated execution

The main script refuses to overwrite an existing assignments
collection.

To repeat the exercise, run the guarded reset script first:

```sh
mongosh "mongodb://127.0.0.1:27017" --quiet --norc \
  --file reset.mongosh.js
```

Or, when using Docker:

```sh
docker exec -i hw10-1-mongo mongosh --quiet --norc \
  --file /dev/stdin < reset.mongosh.js
```

After a successful reset, run the main exercise script again.

The reset script checks the existing dataset against the expected
final homework records before dropping the assignments collection.

If the dataset differs, the reset is aborted. Other collections
and databases are not modified.

Use these scripts only with a dedicated educational MongoDB instance.
The reset guard checks document contents, not database ownership.
An interrupted or partially completed run may require manual inspection.

## Basic operations results

The initial query for scores above 80 returns Alice Morgan and
Emma Wilson.

Andrew Miller's score is increased from 78 to 83 using `$inc`.

Daniel Brown, who has the lowest score of 68, is deleted.
The document is selected using ascending score ordering
and an ObjectId tie-breaker.

### Final dataset

| Name | Subject | Score |
|---|---|---:|
| Alice Morgan | JavaScript | 92 |
| Andrew Miller | JavaScript | 83 |
| Emma Wilson | Databases | 84 |
| Sophia Davis | Networks | 75 |

The projection explicitly excludes `_id` and returns only
the `name` and `score` fields.

## Aggregation results

The aggregation pipeline uses:

- `$group` to group documents by subject;
- `$avg` to calculate average scores;
- `$match` to filter calculated averages;
- `$project` and `$round` to format the results;
- `$sort` to provide consistent ordering.

| Subject | Average score | Above 75 |
|---|---:|---|
| JavaScript | 87.5 | Yes |
| Databases | 84 | Yes |
| Networks | 75 | No |

Filtering is performed before rounding. Networks is excluded
because its average equals 75 rather than exceeding it.

## Indexes and query execution plans

A unique ascending index named `unique_student_name`
is created on the `name` field.

```javascript
assignments.createIndex(
  { name: 1 },
  { unique: true, name: 'unique_student_name' }
)
```

The query `{ name: /^A/ }` returns Alice Morgan and Andrew Miller.

### Execution statistics

The following results were observed during the full execution
on December 15, 2026, using `explain('executionStats')`.

| Metric | Before index | Automatic plan | Explicit hint |
|---|---:|---:|---:|
| Documents returned | 2 | 2 | 2 |
| Documents examined | 4 | 2 | 2 |
| Keys examined | 0 | 3 | 3 |
| Execution time (ms) | 0 | 0 | 0 |
| Winning plan | COLLSCAN | FETCH / IXSCAN | FETCH / IXSCAN |

MongoDB automatically selected the name index after its creation.

The indexed query examined 50% fewer documents. The dataset is too
small to support a reliable query latency improvement claim.

An additional duplicate insertion attempt was rejected with
MongoDB error code 11000 (E11000), confirming that the unique
constraint was enforced.

## Data protection

The project includes the following safeguards:

- Existing assignments collection protection.
- Dataset verification before collection reset.
- Deterministic selection of the lowest-scoring student.
- Unique index enforcement.
- Assertions for expected operation results.
- Final document count verification.

The main exercise and reset scripts operate only on the
`studentDB.assignments` collection.

## Verification

The scripts were verified against MongoDB 8.0 using mongosh 2.14.3
inside the existing Homework 10 Docker environment.

| Check | Result |
|---|---|
| JavaScript syntax | PASS |
| All 12 LMS requirements | PASS |
| Full script execution | PASS |
| Aggregation boundary condition | PASS |
| Automatic index selection | PASS |
| Existing collection protection | PASS |
| Guarded dataset reset | PASS |
| Repeated execution | PASS |
| Unique constraint verification | PASS |
| Final document and index counts | PASS |

### Static demo quality assurance

| Check | Result |
|---|---|
| Visual refinement | PASS (10/10) |
| Responsive layout | PASS |
| Light and dark themes | PASS |
| Smooth anchor navigation | PASS |
| W3C HTML validation | 0 errors, 0 warnings |
| W3C CSS validation | PASS |
| Local assets, links and anchors | PASS (12/12) |
| Unique HTML IDs | PASS (10/10) |
| SVG syntax | PASS |
| JavaScript syntax | PASS |

The static preview was verified locally on December 15, 2026.
All displayed database results originate from actual Mongo Shell
execution evidence.

### Database isolation

The exercise was executed in a separate database within the
existing MongoDB development container.

The final document and index counts were verified for both
homework databases.

| Database | Collection | Documents | Indexes |
|---|---|---:|---:|
| express_studio_hw10 | articles | 20 | 4 |
| studentDB | assignments | 4 | 2 |

The observed document and index counts remained consistent
with the expected state of both projects.

### Execution evidence

The `results/` directory contains actual Mongo Shell output
captured during verification.

| File | Description |
|---|---|
| execution-output.txt | Complete execution of all homework tasks |
| protection-output.txt | Existing collection protection check |
| repeatability-output.txt | Successful execution after guarded reset |

The protection output contains an intentional error demonstrating
that the script does not overwrite an existing collection.

ObjectIds and execution times may differ between runs.

### Final result

- Mandatory requirements: 7/7
- Optional aggregation requirements: 2/2
- Optional indexing requirements: 3/3
- Total requirements: 12/12
- Requirements coverage: 100%
- Full successful executions: 2/2
- Duplicate rejection: PASS
- Existing collection protection: PASS
- Guarded reset and repeatability: PASS

```text
TASK 1: ALL CHECKS PASSED
TASK 2: ALL CHECKS PASSED
TASK 3: ALL CHECKS PASSED
HOMEWORK 10.1: ALL REQUIREMENTS PASSED
```

## Related homework

Homework 10 — MongoDB Refactoring with Mongoose:

[express-homework-10-mongoose](https://github.com/andrii-dolzhenko/express-homework-10-mongoose)

## Author

**Andrii Dolzhenko**

---

Copyright © 2026 Andrii Dolzhenko. All rights reserved.
