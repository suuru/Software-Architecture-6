/**
 * CLEAN CODE CHEAT SHEET & EXAMPLES
 * Based on "Clean Code: A Handbook of Agile Software Craftsmanship"
 */

// =============================================================================
// CHAPTER 1: CLEAN CODE
// =============================================================================
/*
 * Key Takeaways:
 * 1. The Boy Scout Rule: Always leave the code cleaner than you found it.
 * 2. Productivity Trap: Messy code slows down the team exponentially over time.
 * 3. Readability: Code is read much more often than it is written; optimize for the reader.
 * 4. Code should be elegant and efficient: Logic should be straightforward to make it hard for bugs to hide.
 */

// Example: Applying the Boy Scout Rule while fixing a bug or adding a feature
function processUserData_Refactored(userPayload) {
  // Instead of just patching a mess, we rename 'd' to 'timestamp' to improve clarity
  const timestamp = new Date(); 
  // ... rest of logic
}

// =============================================================================
// CHAPTER 2: MEANINGFUL NAMES
// =============================================================================
/*
 * Key Takeaways:
 * 1. Use Intention-Revealing Names: Names should tell you why it exists and what it does.
 * 2. Avoid Disinformation: Avoid names that mean something else (e.g., don't name a group 'accountList' if it's not a List).
 * 3. Use Searchable Names: Avoid single-letter variables except for very local loops.
 * 4. Pick One Word per Concept: Be consistent (e.g., don't mix 'fetch', 'get', and 'retrieve' for the same action).
 */

// Bad: Non-descriptive, magic number
const d = 86400; 

// Good: Intention-revealing and searchable
const SECONDS_IN_A_DAY = 86400;
const daysSinceLastUpdate = elapsedTimeInSeconds / SECONDS_IN_A_DAY;

// =============================================================================
// CHAPTER 3: FUNCTIONS
// =============================================================================
/*
 * Key Takeaways:
 * 1. Small!: Functions should be very small (hardly ever 20 lines long).
 * 2. Do One Thing: A function should have one responsibility and one level of abstraction.
 * 3. Use Descriptive Names: A long descriptive name is better than a short enigmatic name.
 * 4. Command Query Separation: Functions should either change the state of an object or return info about it, but not both.
 */

// Bad: Does too many things (checks existence AND sets value)
function setUsernameIfEmpty(user, name) {
  if (!user.name) {
    user.name = name;
    return true;
  }
  return false;
}

// Good: Separated responsibilities
function isUsernameUnset(user) {
  return !user.name;
}
function updateUsername(user, name) {
  user.name = name;
}

// =============================================================================
// CHAPTER 4: COMMENTS
// =============================================================================
/*
 * Key Takeaways:
 * 1. Comments are Failures: Use them only when you can't express yourself in code.
 * 2. Explain yourself in code: Refactor messy code instead of explaining it with a comment.
 * 3. Good Comments: Legal comments, informative (regex explanation), or "Warning of consequences."
 * 4. Bad Comments: Mumbling, redundant, misleading, or commented-out code.
 */

// Bad: Comment explaining complex logic
if (employee.flags & HOURLY && employee.age > 65) { // Check if eligible for senior hourly pay
  // ...
}

// Good: Code explains itself
if (employee.isEligibleForSeniorHourlyPay()) {
  // ...
}

// =============================================================================
// CHAPTER 5: FORMATTING
// =============================================================================
/*
 * Key Takeaways:
 * 1. Vertical Openness: Use blank lines to separate concepts (methods, variables).
 * 2. Vertical Distance: Concepts that are closely related should be kept vertically close to each other.
 * 3. The Newspaper Metaphor: High-level concepts at the top, details at the bottom.
 * 4. Team Rules: Follow the established style guide of the project/team above all else.
 */

// Good Vertical Formatting
class UserProfile {
  constructor(name) {
    this.name = name;
  }

  // Related methods are kept together
  getName() { return this.name; }
  setName(name) { this.name = name; }
}

// =============================================================================
// CHAPTER 6: OBJECTS AND DATA STRUCTURES
// =============================================================================
/*
 * Key Takeaways:
 * 1. Data Abstraction: Hide implementation; expose abstract interfaces to manipulate data.
 * 2. Law of Demeter: A module should not know about the innards of the objects it manipulates.
 * 3. Avoid "Train Wrecks": Multiple calls like a.getB().getC().doSomething() indicate poor encapsulation.
 * 4. Objects vs Data Structures: Objects hide data/expose behavior; Data Structures expose data/have no behavior.
 */

// Bad: "Train Wreck" violating Law of Demeter
const zip1 = user.getContactInfo().getAddress().getZipCode();

// Good: Ask the object for what you need directly
const zip2 = user.getZipCode();

// =============================================================================
// CHAPTER 7: ERROR HANDLING
// =============================================================================
/*
 * Key Takeaways:
 * 1. Use Exceptions rather than Return Codes: It keeps the business logic clean.
 * 2. Write your Try-Catch-Finally statement first: This defines the scope of your code.
 * 3. Don't Return Null: Return an empty collection or a "Special Case" object to avoid NullPointerErrors.
 * 4. Provide Context with Exceptions: Mention the failed operation and type of failure.
 */

// Good: Returning an empty list instead of null to prevent caller crashes
function getEmployees() {
  if (databaseEmpty) {
    return []; // Never return null
  }
  return db.fetchAll();
}

// =============================================================================
// CHAPTER 8: BOUNDARIES
// =============================================================================
/*
 * Key Takeaways:
 * 1. Use Learning Tests: Write tests for third-party APIs to understand them.
 * 2. Wrap Third-Party Code: Create a wrapper or adapter to minimize the impact of external changes.
 * 3. Avoid passing Maps/Generics everywhere: If you use a Map for sensors, wrap it in a 'Sensors' class.
 */

// Good: Wrapping a generic Map to control the interface
class SensorRegistry {
  constructor() {
    this.sensors = new Map();
  }
  getSensorById(id) {
    return this.sensors.get(id);
  }
}

// =============================================================================
// CHAPTER 9: UNIT TESTS
// =============================================================================
/*
 * Key Takeaways:
 * 1. TDD Laws: Don't write production code until you have a failing test.
 * 2. Keep Tests Clean: Tests are as important as production code; they provide documentation and safety.
 * 3. F.I.R.S.T. Principles: Fast, Independent, Repeatable, Self-Validating, Timely.
 * 4. One Assert per Test: (Or at least keep assertions minimal and focused on one concept).
 */

// Good: Focused test on a single concept
test('should determine if user is adult', () => {
  const user = new User({ age: 20 });
  expect(user.isAdult()).toBe(true);
});

// =============================================================================
// CHAPTER 10: CLASSES
// =============================================================================
/*
 * Key Takeaways:
 * 1. Single Responsibility Principle (SRP): A class should have only one reason to change.
 * 2. Cohesion: Methods should use the instance variables of the class.
 * 3. Organize for Change: Use subclasses or interfaces to avoid modifying existing code for new features.
 */

// Good: Separating responsibilities into specialized classes
class Payroll {
  calculatePay(employee) { /* ... */ }
}
class PayrollReport {
  generate(employee) { /* ... */ }
}

// =============================================================================
// CHAPTER 11: SYSTEMS / CHAPTER 12: EMERGENCE
// =============================================================================
/*
 * Key Takeaways:
 * 1. Separate Construction from Use: Use Dependency Injection to manage object lifecycles.
 * 2. Simple Design Rules: 1. Runs all tests, 2. No duplication, 3. Expresses intent, 4. Minimal classes/methods.
 * 3. Refactor: Once tests pass, continuously clean up duplication and improve names.
 */

// =============================================================================
// CHAPTER 13: CONCURRENCY
// =============================================================================
/*
 * Key Takeaways:
 * 1. Concurrency is a decoupling strategy: It decouples WHAT from WHEN.
 * 2. Keep Concurrency-related code separate: Don't mix it with business logic.
 * 3. Limit shared data: Use copies of data or stay "data-isolated" when possible.
 */

// =============================================================================
// CHAPTER 17: SMELLS AND HEURISTICS
// =============================================================================
/*
 * Key Takeaways:
 * 1. G5: Duplication! (DRY - Don't Repeat Yourself).
 * 2. G28: Encapsulate Conditionals.
 * 3. G30: Functions should do one thing.
 * 4. F1: Too many arguments (try to keep to 3 or fewer).
 */

// Example: Encapsulate Conditionals
// Bad
if (timer.hasExpired() && !timer.isRecurrent()) { /* ... */ }

// Good
if (shouldBeDeleted(timer)) { /* ... */ }