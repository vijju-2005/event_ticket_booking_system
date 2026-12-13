# Evently – Testing Report

## 1. Introduction

This document describes the testing activities performed on the Evently Event Ticket Booking System.

The purpose of testing was to verify application functionality, frontend responsiveness, backend configuration and database connectivity.

## 2. Testing Areas

### 2.1 Frontend Testing
- Verified frontend application startup.
- Checked page navigation.
- Checked event listing and event details.
- Checked authentication screens.
- Checked form validation.
- Checked responsive layouts.

### 2.2 Backend Testing
- Verified backend server startup.
- Checked API integration.
- Verified backend TypeScript build.
- Checked database connectivity.

### 2.3 Database Testing
- Verified MongoDB connection.
- Checked database configuration.
- Verified event and booking operations through the application.

## 3. Frontend Test Results

| Test | Result |
|---|---|
| Frontend startup | Passed |
| TypeScript checks | Passed |
| Production build | Passed |
| Frontend automated tests | Passed |
| Event listing and details | Checked |
| Responsive layout | Passed |

Frontend automated test results:
- 3 test files passed.
- 4 tests passed.

## 4. Backend Test Results

| Test | Result |
|---|---|
| Backend startup | Passed |
| MongoDB connection | Passed |
| TypeScript build | Passed |
| Backend integration tests | Blocked |

## 5. Responsive Testing

The application was checked at different screen widths.

| Device Category | Width | Result |
|---|---:|---|
| Small Mobile | 320px | Passed |
| Mobile | 390px | Passed |
| Tablet | 768px | Passed |
| Small Desktop | 1024px | Passed |
| Desktop | 1440px | Passed |

No horizontal overflow was reported during the browser checks.

## 6. Backend Integration Test Limitation

Backend integration tests were blocked by a MongoMemoryServer connection handshake error.

Reported error:

`Missing required sub-document 'driver' in the client metadata document`

The issue was reproduced with MongoDB test binaries 6.0.14 and 7.0.14.

The tests could not reach their actual test logic. Therefore, backend integration tests should not be considered passed.

## 7. Conclusion

The frontend build, frontend automated tests, backend TypeScript build and MongoDB connection were verified successfully.

The backend integration test environment requires further investigation before the complete backend integration test suite can be considered successful.