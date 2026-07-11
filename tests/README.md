# AI Financial Intelligence Platform - Test Suites

This directory contains automated tests verifying the business logic, API stability, repository integration constraints, security vulnerabilities, and performance throughput.

---

## 📂 Test Categories

1. **Unit Tests (`tests/unit/`)**
   - Validates usecase parameters, quiz evaluations, index direction indicators, and company comparison tables without spinning up servers or active database pools.
   - Run using `npm test`.

2. **API Tests (`tests/api/`)**
   - Spins up Express servers using `supertest` to test endpoints payload validations, query page limits, and HTTP error statuses.

3. **Integration Tests (`tests/integration/`)**
   - Verifies the mock fallback states and PostgreSQL pools.

4. **Security Tests (`tests/security/`)**
   - Validates access control guards (role verification) and inspects inputs for SQL injection payload blocks and script escaping safeguards.

5. **Performance Tests (`tests/performance/`)**
   - A standalone Node load simulation script testing response latency under concurrent fetch request loads.
   - Run using `npm run perf-test`.

---

## 🛠️ Executing Tests

Install development dependencies:
```bash
npm install
```

Run Jest test suite:
```bash
npm test
```

Execute load simulation:
```bash
npm run perf-test
```
